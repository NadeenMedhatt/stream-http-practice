const path = require("node:path");
const fs = require("node:fs");
const { createGzip } = require("node:zlib");
const http = require("node:http");

/*** Part1: Core Modules ***/
/***  Use a readable stream to read a file in chunks and log each chunk. ***/

// const filePath=path.resolve('./big.txt')
// const readStream = fs.createReadStream(filePath,{encoding:'utf-8'});
// readStream.on('data', (chunk) => {
//     console.log({ chunk });
// });

/********************** End **************************** */

/*** Use readable and writable streams to copy content from one file to another. ***/

// const sourcePath=path.resolve('./source.txt')
// const destPath=path.resolve('./dest.txt')
// const readStream = fs.createReadStream(sourcePath, { encoding: "utf-8" });
// const writeStream = fs.createWriteStream(destPath);
// readStream.on('data', (chunk) => {
//     writeStream.write(chunk);
// });

/********************** End **************************** */

/*** Create a pipeline that reads a file, compresses it, and writes it to another file. ***/

// const filePath = path.resolve("./data.txt");
// const readStream = fs.createReadStream(filePath, { encoding: "utf-8" });
// const destPath=path.resolve('./data.txt.gz')
// const writeStream = fs.createWriteStream(destPath);
// const zip = createGzip();
// readStream.pipe(zip).pipe(writeStream);

/********************** End **************************** */

/********************** End Of Part 1 **************************** */

/*** Part2: Simple CRUD Operations Using HTTP ***/



let users = [];
function readFile() {
  const filePath = path.resolve("./users.json");
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, { encoding: "utf-8" });
    users = content ? JSON.parse(content) : [];
  }
}
function updateFile() {
  const filePath = path.resolve("./users.json");
  const content = JSON.stringify(users);
  fs.writeFileSync(filePath, content, { encoding: "utf-8", flag: "w" });
}
readFile();
function checkEmailExist({ email, id }) {
  readFile();
  const user = users.find((element) => {
    if (id) {
      return element.email == email && element.id != id;
    }
    return element.email == email;
  });
  return user;
}
/*** Create an API that adds a new user to your users stored in a JSON file. (ensure that the email of the new user doesn’t exist before) ***/

function addUser({ name, age, email }) {
  const user = checkEmailExist({ email });
  if (user) {
    return {
      message: "Email Already Exists",
      port: 409,
    };
  }
  users.push({ id: Date.now(), name, age, email });
  updateFile();
  return {
    message: "User Added Successfully",
    port: 200,
  };
}
/*** Create an API that updates an existing user's name, age, or email by their ID. The user ID should be retrieved from the URL ***/

function updateUser(id, data) {
  const { name, age, email } = data;
  const index = users.findIndex((user) => user.id == id);
  if (index == -1) {
    return {
      message: "User not Exists",
      port: 409,
    };
  }
  if (email && checkEmailExist({ email, id })) {
    return {
      message: "Email Already Exists",
      port: 409,
    };
  }
  if (name) {
    users[index].name = name;
  }
  if (age) {
    users[index].age = age;
  }
  if (email) {
    users[index].email = email;
  }
  updateFile();
  return {
    message: "User Updated Successfully",
    port: 200,
  };
}
/*** Create an API that deletes a User by ID. The user id should be retrieved from the URL ***/

function deleteUser(id) {
  const index = users.findIndex((user) => user.id == id);
  if (index == -1) {
    return {
      message: "User not Exists",
      port: 409,
    };
  }
  const newUsers = users.filter((element) => {
    return element.id != id;
  });
  users = newUsers;
  updateFile();
  return {
    message: "User Deleted Successfully",
    port: 200,
  };
}

let port = 3000;
function listen() {
  return httpServer.listen(port, "127.0.0.1", () => {
    console.log(`server Is Running On ${port}`);
  });
}

const httpServer = http.createServer((req, res) => {
  const { url, method } = req;
  if (method === "POST" && url === "/user") {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
    });

    req.on("end", () => {
      data = JSON.parse(data);
      const result = addUser(data);
      res.writeHead(result.port, { "content-type": "application/json" });
      res.write(JSON.stringify({ message: result.message }));
      res.end();
    });
  } else if (method === "PATCH" && url.startsWith("/user/")) {
    const id = url.split("/")[2];
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
    });

    req.on("end", () => {
      data = JSON.parse(data);
      const result = updateUser(id, data);
      console.log(result);

      res.writeHead(result.port, { "content-type": "application/json" });
      res.write(JSON.stringify({ message: result.message }));
      res.end();
    });
  } else if (method === "DELETE" && url.startsWith("/user/")) {
    const id = url.split("/")[2];
    const result = deleteUser(id);
    res.writeHead(result.port, { "content-type": "application/json" });
    res.write(JSON.stringify({ message: result.message }));
    res.end();
  } else if (method === "GET" && url === "/user") {
    res.writeHead(200, { "content-type": "application/json" });
    res.write(JSON.stringify(users));
    res.end();
  } else if (method === "GET" && url.startsWith("/user/")) {
    const id = url.split("/")[2];

    const user = users.find((element) => {
      return element.id == id;
    });
    if (user) {
      res.writeHead(200, { "content-type": "application/json" });
      res.write(JSON.stringify(user));
      res.end();
    } else {
      res.writeHead(404, { "content-type": "application/json" });
      res.write(JSON.stringify({ message: "User Not Found" }));
      res.end();
    }
  } else {
    res.writeHead(404, { "content-type": "application/json" });
    res.end(JSON.stringify({ message: "404 Not Found" }));
  }
});
listen();

httpServer.on("error", (error) => {
  console.log(error);
  if (error.code === "EADDRINUSE") {
    ++port;
    listen();
  } else {
    httpServer.close();
  }
});
httpServer.on("close", () => {
  console.log("Server Is Offline");
});
/********************** End Of Part 2 **************************** */

