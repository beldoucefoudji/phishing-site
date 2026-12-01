const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;

const PUBLIC = path.join(__dirname, "public");
const DATA_FILE = path.join(__dirname, "registrations.txt");

const mimeTypes = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8"
};

const server = http.createServer((req, res) => {

    if (req.method === "POST" && req.url === "/api/register") {

        let body = "";

        req.on("data", chunk => {
            body += chunk;

            if (body.length > 10000) {
                req.destroy();
            }
        });

        req.on("end", () => {

            try {

                const data = JSON.parse(body);

                const name = String(data.fullName || "").trim();
                const email = String(data.email || "").trim();
                const phone = String(data.phone || "").trim();
                const country = String(data.country || "").trim();
                const category = String(data.category || "General").trim();

                if (!data.consent || !name || !email || !phone || !country) {
                    res.writeHead(400, {
                        "Content-Type": "application/json"
                    });

                    return res.end(JSON.stringify({
                        error: "Please complete all fields and confirm registration."
                    }));
                }

                if (name.length > 100 ||
                    email.length > 150 ||
                    phone.length > 30 ||
                    country.length > 60 ||
                    category.length > 80 ||
                    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

                    res.writeHead(400, {
                        "Content-Type": "application/json"
                    });

                    return res.end(JSON.stringify({
                        error: "Invalid registration information."
                    }));
                }

                const clean = value =>
                    value.replace(/[\r\n\t]/g, " ");

                const record = `
--------------------------------
UBA WEBSITE REGISTRATION
Date: ${new Date().toISOString()}
Name: ${clean(name)}
Email: ${clean(email)}
Phone: ${clean(phone)}
Country: ${clean(country)}
Category: ${clean(category)}
--------------------------------

`;

                fs.appendFile(DATA_FILE, record, "utf8", err => {

                    if (err) {
                        res.writeHead(500, {
                            "Content-Type": "application/json"
                        });

                        return res.end(JSON.stringify({
                            error: "Could not save the text file."
                        }));
                    }

                    // Prints every new submission into Render Logs
                    console.log("NEW SUBMISSION:\n" + record);

                    res.writeHead(200, {
                        "Content-Type": "application/json"
                    });

                    res.end(JSON.stringify({
                        success: true
                    }));

                });

            } catch (error) {

                res.writeHead(400, {
                    "Content-Type": "application/json"
                });

                res.end(JSON.stringify({
                    error: "Invalid request."
                }));
            }
        });

        return;
    }

    // View saved registrations in browser at /registrations
    if (req.method === "GET" && req.url === "/registrations") {
        fs.readFile(DATA_FILE, "utf8", (err, content) => {
            res.writeHead(200, {
                "Content-Type": "text/plain; charset=utf-8"
            });
            res.end(err ? "No registrations saved yet." : content);
        });
        return;
    }

    if (req.method !== "GET") {
        res.writeHead(405);
        return res.end("Method not allowed");
    }

    const requestedPath =
        req.url === "/" ? "/index.html" : decodeURIComponent(req.url.split("?")[0]);

    const filePath = path.normalize(
        path.join(PUBLIC, requestedPath)
    );

    if (!filePath.startsWith(PUBLIC + path.sep)) {
        res.writeHead(403);
        return res.end("Forbidden");
    }

    fs.readFile(filePath, (err, content) => {

        if (err) {
            res.writeHead(404);
            return res.end("Not found");
        }

        const extension = path.extname(filePath);

        res.writeHead(200, {
            "Content-Type":
                mimeTypes[extension] || "application/octet-stream",
            "X-Content-Type-Options": "nosniff"
        });

        res.end(content);
    });

});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log("Data stored in registrations.txt");
});