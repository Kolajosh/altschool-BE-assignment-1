const http = require("http");
const fs = require("fs");
const path = require("path");

const hostname = "localhost";
const port = 3000;

/**
 * Handle HTML file requests
 */
const htmlFileHandler = function (request, response) {
  const url = request.url;

  // Default to index.html if visiting root
  let filename = "index.html";

  // If requesting a specific .html file
  if (url.endsWith(".html")) {
    filename = url.substring(1); // Remove leading /
  }

  // Path to the HTML file
  const htmlFilePath = path.join(__dirname, "static", filename);

  // Try to read the file
  fs.readFile(htmlFilePath, function (error, html) {
    if (error) {
      // File not found - try to load 404.html
      const notFoundPath = path.join(__dirname, "static", "404.html");

      fs.readFile(notFoundPath, function (err, notFoundHtml) {
        if (err) {
          // If 404.html doesn't exist either
          response.writeHead(404);
          response.end("404 - Page Not Found");
        } else {
          response.setHeader("Content-Type", "text/html");
          response.writeHead(404);
          response.write(notFoundHtml);
          response.end();
        }
      });
    } else {
      // File found - send it
      response.setHeader("Content-Type", "text/html");
      response.writeHead(200);
      response.write(html);
      response.end();
    }
  });
};

// Create the server
const server = http.createServer(htmlFileHandler);

server.listen(port, hostname, () => {
  console.log(`HTML Server running at http://${hostname}:${port}/`);
  console.log(`Visit http://${hostname}:${port}/index.html`);
});
