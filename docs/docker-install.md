# Install Chrome & Triads with Docker

Install Docker Desktop or Docker Engine and start Docker. Use a desktop browser with WebGL 2 to play.

## Load the release image

Download `chrome-and-triads-1.0.0.tar.gz` and open a terminal in the folder containing it. The prebuilt image targets Linux x86-64 containers. On ARM, use the source build below for a native image.

```sh
docker load -i chrome-and-triads-1.0.0.tar.gz
docker run -d --name chrome-and-triads --restart unless-stopped -p 127.0.0.1:8080:8080 chrome-and-triads:1.0.0
```

Open [the game](http://127.0.0.1:8080/) in your browser. The port binding limits access to this computer. If port 8080 is already in use, replace `127.0.0.1:8080:8080` with `127.0.0.1:8081:8080` and open [port 8081](http://127.0.0.1:8081/).

Saves are stored in the browser profile for the address you use. Keep the same browser profile, hostname and port to resume your saves after a container restart. Saves from the standalone HTML file use a separate browser storage location.

```sh
docker stop chrome-and-triads
docker start chrome-and-triads
docker logs chrome-and-triads
```

## Build from the project

Run these commands from the project folder using Node.js 24 and Docker.

```sh
npm ci
npm run build
docker build -t chrome-and-triads:1.0.0 .
```

Then run the same `docker run` command above. To test multiplayer locally, open the same game address in two browser profiles and go to **Tab → Games & races → City online**. Use trusted networks for multiplayer.
