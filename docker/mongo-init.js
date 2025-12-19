db.createUser({
  user: "tabme",
  pwd: "tabme",
  roles: [
    {
      role: "readWrite",
      db: "tabme"
    }
  ]
});
