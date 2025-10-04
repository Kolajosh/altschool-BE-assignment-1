const http = require("http");
const fs = require("fs");

const hostname = "localhost";
const port = 4000;
const ITEMS_FILE = "items.json";

// Helper: Generate simple ID
function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

// Helper: Get all items from file
function getItems() {
  if (!fs.existsSync(ITEMS_FILE)) {
    fs.writeFileSync(ITEMS_FILE, "[]");
    return [];
  }
  const data = fs.readFileSync(ITEMS_FILE, "utf8");
  return JSON.parse(data);
}

// Helper: Save items to file
function saveItems(items) {
  fs.writeFileSync(ITEMS_FILE, JSON.stringify(items, null, 2));
}

// Helper: Get request body
function getBody(req, callback) {
  let body = "";
  req.on("data", (chunk) => {
    body += chunk;
  });
  req.on("end", () => {
    try {
      callback(null, JSON.parse(body));
    } catch (error) {
      callback(error, null);
    }
  });
}

// Main request handler
function eventHandler(req, res) {
  const method = req.method;
  const url = req.url;

  console.log(`${method} ${url}`);

  // Set JSON response header
  res.setHeader("Content-Type", "application/json");

  // CREATE: POST /items
  if (method === "POST" && url === "/items") {
    getBody(req, (error, body) => {
      if (error || !body.name || !body.price || !body.size) {
        res.writeHead(400);
        res.end(
          JSON.stringify({
            success: false,
            message: "Name, price, and size are required",
          })
        );
        return;
      }

      // Validate size
      if (!["s", "m", "l"].includes(body.size.toLowerCase())) {
        res.writeHead(400);
        res.end(
          JSON.stringify({
            success: false,
            message: "Size must be s, m, or l",
          })
        );
        return;
      }

      // Create new item
      const newItem = {
        id: generateId(),
        name: body.name,
        price: body.price,
        size: body.size.toLowerCase(),
      };

      // Save to file
      const items = getItems();
      items.push(newItem);
      saveItems(items);

      // Send response
      res.writeHead(201);
      res.end(
        JSON.stringify({
          success: true,
          message: "Item created",
          data: newItem,
        })
      );
    });
    return;
  }

  // READ ALL: GET /items
  if (method === "GET" && url === "/items") {
    const items = getItems();
    res.writeHead(200);
    res.end(
      JSON.stringify({
        success: true,
        message: "Items retrieved",
        data: items,
      })
    );
    return;
  }

  // READ ONE: GET /items/:id
  if (method === "GET" && url.startsWith("/items/")) {
    const id = url.split("/")[2];
    const items = getItems();
    const item = items.find((item) => item.id === id);

    if (!item) {
      res.writeHead(404);
      res.end(
        JSON.stringify({
          success: false,
          message: "Item not found",
        })
      );
      return;
    }

    res.writeHead(200);
    res.end(
      JSON.stringify({
        success: true,
        message: "Item found",
        data: item,
      })
    );
    return;
  }

  // UPDATE: PUT /items/:id
  if (method === "PUT" && url.startsWith("/items/")) {
    const id = url.split("/")[2];

    getBody(req, (error, body) => {
      if (error) {
        res.writeHead(400);
        res.end(
          JSON.stringify({
            success: false,
            message: "Invalid request",
          })
        );
        return;
      }

      const items = getItems();
      const index = items.findIndex((item) => item.id === id);

      if (index === -1) {
        res.writeHead(404);
        res.end(
          JSON.stringify({
            success: false,
            message: "Item not found",
          })
        );
        return;
      }

      // Update item
      if (body.name) items[index].name = body.name;
      if (body.price) items[index].price = body.price;
      if (body.size) items[index].size = body.size.toLowerCase();

      saveItems(items);

      res.writeHead(200);
      res.end(
        JSON.stringify({
          success: true,
          message: "Item updated",
          data: items[index],
        })
      );
    });
    return;
  }

  // DELETE: DELETE /items/:id
  if (method === "DELETE" && url.startsWith("/items/")) {
    const id = url.split("/")[2];
    const items = getItems();
    const index = items.findIndex((item) => item.id === id);

    if (index === -1) {
      res.writeHead(404);
      res.end(
        JSON.stringify({
          success: false,
          message: "Item not found",
        })
      );
      return;
    }

    // Delete item
    const deletedItem = items.splice(index, 1)[0];
    saveItems(items);

    res.writeHead(200);
    res.end(
      JSON.stringify({
        success: true,
        message: "Item deleted",
        data: deletedItem,
      })
    );
    return;
  }

  // Route not found
  res.writeHead(404);
  res.end(
    JSON.stringify({
      success: false,
      message: "Route not found",
    })
  );
}

// Create the server
const server = http.createServer(eventHandler);

server.listen(port, hostname, () => {
  console.log(`API Server running at http://${hostname}:${port}/`);
  console.log("Endpoints:");
  console.log("  POST   /items      - Create item");
  console.log("  GET    /items      - Get all items");
  console.log("  GET    /items/:id  - Get one item");
  console.log("  PUT    /items/:id  - Update item");
  console.log("  DELETE /items/:id  - Delete item");
});
