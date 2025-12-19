const fs = require('fs')
var data = fs.readFileSync("tm.csv").toLocaleString();

var rows = data.split("\n"); // SPLIT ROWS
rows.forEach((row) => {
    columns = row.split(","); //SPLIT COLUMNS
    console.log(columns);
})

console.log(rows)
