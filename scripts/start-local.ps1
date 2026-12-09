#Requires -Version 7.0
param(
    [Parameter(Mandatory)]
    [ipaddress] $BindAddress,
    [ValidateRange(1, 65535)]
    [int] $Port = 8443,
    [string] $DataDirectory = (Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'WorstBuy')
)

$ErrorActionPreference = 'Stop'
$address = $BindAddress.ToString()
if ($address -notmatch '^(127\.0\.0\.1|10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)') {
    throw 'Choose a private IPv4 address assigned to this computer, or 127.0.0.1.'
}

$storage = (New-Item -ItemType Directory -Path $DataDirectory -Force).FullName
$certificatePath = Join-Path $storage "cert-$address.pem"
$keyPath = Join-Path $storage "key-$address.pem"
$renew = -not ((Test-Path -LiteralPath $certificatePath) -and (Test-Path -LiteralPath $keyPath))
if (-not $renew) {
    $existing = [Security.Cryptography.X509Certificates.X509Certificate2]::CreateFromPemFile($certificatePath, $keyPath)
    $renew = $existing.NotAfter -le (Get-Date)
    $existing.Dispose()
}
if ($renew) {
    $rsa = [Security.Cryptography.RSA]::Create(2048)
    try {
        $request = [Security.Cryptography.X509Certificates.CertificateRequest]::new(
            "CN=$address", $rsa, [Security.Cryptography.HashAlgorithmName]::SHA256,
            [Security.Cryptography.RSASignaturePadding]::Pkcs1
        )
        $names = [Security.Cryptography.X509Certificates.SubjectAlternativeNameBuilder]::new()
        $names.AddIpAddress($BindAddress)
        $request.CertificateExtensions.Add($names.Build())
        $now = [DateTimeOffset]::UtcNow
        $certificate = $request.CreateSelfSigned($now.AddMinutes(-5), $now.AddDays(90))
        try {
            [IO.File]::WriteAllText($keyPath, $rsa.ExportPkcs8PrivateKeyPem())
            [IO.File]::WriteAllText($certificatePath, $certificate.ExportCertificatePem())
        } finally {
            $certificate.Dispose()
        }
    } finally {
        $rsa.Dispose()
    }
}

$env:SQLITE_PATH = Join-Path $storage 'worstbuy.sqlite'
$env:TLS_KEY_PATH = $keyPath
$env:TLS_CERT_PATH = $certificatePath
$env:SESSION_SECRET = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
$env:HOST = $address
$env:PORT = "$Port"

Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    node server.js
    exit $LASTEXITCODE
} finally {
    Pop-Location
}
