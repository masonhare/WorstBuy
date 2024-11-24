Token: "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"

How to run git commands from command prompt:

### Steps to Commit and Push Changes to GitHub:

1. **Configure Git Username and Email:**
   	To ensure your commits are properly attributed:

   	git config --global user.name "Your GitHub Username"
   	git config --global user.email "Your GitHub Email"

2. **Update remote url command using account username and api token for access:**

git remote set-url origin https://jasonclone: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@github.com/jasonclone/Mason-s-Comp-380-project.git


1. After changes, commit to repo:** 
   	Stage the modified files:
	
	git add .

	Write the commit command with description

	git commit -m "commit description text"

2. **Pushing or pulling changes:** 
	**Pushing:**
	(MAKE SURE YOU ARE IN PROJECT ROOT DIRECTORY)
	After you’ve made changes locally, you send them to the remote repository (GitHub) with:

	git push origin main

        **Pulling:** 
	When you want to get the latest changes that others made to the remote repository, you pull them into your 	local repository:

	git pull origin main --rebase

**How to see git commits graph with names and time ago:**

git log --graph --pretty=format:"%Cred%h%Creset -%C(yellow)%d%Creset %s %Cgreen(%cr) %C(bold blue)<%an>%Creset" --abbrev-commit





