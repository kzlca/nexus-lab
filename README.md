# NEXUS LAB

**A shared, browser-based 3D workspace.**

NEXUS LAB is a 3D digital workspace that runs in a modern web browser. Players do not need to install the Godot editor or a native game build.

<div align="center">
  <img
    src="Assets/nexus-lab-screenshot1.png"
    alt="Nexus-lab — screenshot 1"
    width="100%"
  >
  <br>
</div>

## Open NEXUS LAB

- **[Visit the NEXUS LAB introduction page](https://kzlca.github.io/nexus-lab/)**
- **[Play NEXUS LAB in your browser](https://kzlca.github.io/nexus-lab/play/)**

Choose **PLAY NOW** on the introduction page to launch the game.

### First launch and browser caching

The current Web export is approximately **112 MB**. On the first visit, your browser downloads the game assets before the environment can start. Let the game finish loading.

The Web build includes a Progressive Web App service worker. After it has installed and the game assets have been loaded, the browser can reuse locally cached files on later visits instead of downloading the whole game again. Cached files may still be removed by browser storage management, private-browsing sessions, or manual site-data clearing. A new game release can also update the cached files.

For the best experience, use an up-to-date desktop browser with WebAssembly and WebGL 2 enabled.

## Multiplayer

NEXUS LAB's current multiplayer design is **private-network (LAN) hosting**. It is not a public Internet matchmaking service.

A multiplayer session has two roles:

- **Host computer:** runs the separate NEXUS LAB Host App. This local service starts and manages the room coordinator and secure LAN connection.
- **Guest computers:** open the public NEXUS LAB game in their browsers and join the host. Guests do not install the Host App.

All players must be connected to the same trusted local network or to a private VPN that connects their networks.

### Important: Host App availability

The browser game is published here, but the compatible Host App installer/package and its public download instructions have **not yet been published in this repository**. The Host App is a separate host-only service; it is not another game client. Until a compatible Host App package is distributed, visitors can launch the browser game, but cannot independently create a hosted LAN room using this repository alone.

The **Host on LAN** control is intentionally not shown in the public GitHub Pages game. Hosting is started from the Host App. The browser game provides the guest **Join Host** flow.

### How LAN joining is intended to work

Once a compatible Host App release is available:

1. **Host starts the Host App.** The host selects the GitHub Pages game website, starts hosting, and obtains the computer's private LAN IPv4 address from the Host App dashboard.
2. **Host prepares the LAN certificate.** The Host App provides a private-network certificate setup page. Each browser that joins must trust the host's local certificate authority before connecting securely. Follow the Host App's certificate instructions; Firefox users may need to import the CA certificate under **Settings → Privacy & Security → Certificates → View Certificates → Authorities**, then restart Firefox.
3. **Guests open the game.** Each guest visits [NEXUS LAB Play](https://kzlca.github.io/nexus-lab/play/).
4. **Guests enter the host address.** In the game's Join Host interface, enter the host's private IPv4 address (for example, `192.168.88.20`) and select **Join Host**.
5. **Players enter the same room.** The browser connects to the host's coordinator and multiplayer channels over the LAN.

The host can also open the public game in a browser and join using the host computer's own LAN address.

### Network and security notes

- The host and guests must be on the same trusted LAN or connected private VPN.
- The host computer's firewall must allow the Host App's documented LAN ports. In the current Pages-hosting design, the certificate bootstrap uses TCP **8000** and the coordinator/world connection uses TCP **8787**.
- Do **not** configure router port forwarding or expose these private hosting services directly to the public Internet.
- Enter a private LAN IPv4 address, not a public Internet address.
- Do not trust a certificate from an unknown host. Only install the certificate supplied by the host of a session you intend to join.

## Repository layout

```text
nexus-lab/
├── README.md          Instructions and project information
├── index.html         Public introduction page
├── .nojekyll          GitHub Pages static-site marker
└── play/              Exported Godot Web game
    ├── index.html
    ├── index.js
    ├── index.wasm
    ├── index.pck
    └── ...
```

This public repository contains the introduction website and exported browser game. It is not the full Godot development project or the Host App source repository.

## Current release status

- [x] Public introduction page published with GitHub Pages.
- [x] Browser game published under `/play/`.
- [x] PWA service-worker support enabled in the Web export.
- [ ] Compatible Host App public package and host setup guide.
- [ ] End-to-end multiplayer verification between two separate computers on a LAN.

For now, use the [introduction page](https://kzlca.github.io/nexus-lab/) to access NEXUS LAB.
