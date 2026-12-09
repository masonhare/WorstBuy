const { DatabaseSync } = require('node:sqlite');

class Statement {
  constructor(result) {
    this.lastID = result.lastInsertRowid;
    this.changes = result.changes;
  }
}

class Database {
  constructor(filename, _mode, callback) {
    this.filename = filename;
    try {
      this.database = new DatabaseSync(filename, { timeout: 5000 });
    } catch (error) {
      queueMicrotask(() => callback(error));
      return;
    }
    queueMicrotask(() => callback(null));
  }

  serialize(callback) {
    callback();
  }

  run(sql, parameters, callback) {
    return this.execute('run', sql, parameters, callback);
  }

  all(sql, parameters, callback) {
    return this.execute('all', sql, parameters, callback);
  }

  execute(method, sql, parameters, callback) {
    if (typeof parameters === 'function') {
      callback = parameters;
      parameters = [];
    }
    let result;
    try {
      const statement = this.database.prepare(sql);
      const args = Array.isArray(parameters) ? parameters : parameters ? [parameters] : [];
      result = statement[method](...args);
    } catch (error) {
      if (!callback) throw error;
      queueMicrotask(() => callback(error));
      return this;
    }
    if (callback) {
      queueMicrotask(() => {
        if (method === 'run') callback.call(new Statement(result), null);
        else callback(null, result);
      });
    }
    return this;
  }

  close(callback) {
    this.database.close();
    if (callback) queueMicrotask(() => callback(null));
  }
}

module.exports = { Database, OPEN_READWRITE: 2, OPEN_CREATE: 4 };
