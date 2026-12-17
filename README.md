<div align="center">

# NEXUS LAB

### A shared 3D workspace for exploring, creating, and connecting.

Step into an immersive digital environment where people and ideas come together. Explore the space, connect with others, and experience NEXUS LAB directly in your browser.

</div>

<div align="center">
  <img
    src="Assets/Nexus Lab_ Futuristic 3D Workspace.png"
    alt="NEXUS LAB — Share, Connect, Collaborate. A cinematic view of the shared 3D workspace."
    width="100%"
  >
</div>

## Choose what you want to do

<div align="center">

**START HERE · READY TO ENTER?**

<a href="https://kzlca.github.io/nexus-lab/play/"><img src="https://img.shields.io/badge/CLICK_HERE_TO_PLAY-ENTER_THE_3D_WORKSPACE-58BCE9?style=for-the-badge&logo=googlechrome&logoColor=06121b" alt="CLICK HERE TO PLAY NEXUS LAB — open the 3D workspace in your browser" width="520"></a>

**Press the large Play button to launch NEXUS LAB in your browser.**

</div>

---

<div align="center">

**EXPLORE THE PROJECT**

<a href="https://kzlca.github.io/nexus-lab/"><img src="https://img.shields.io/badge/OPEN_THE_WEBSITE-EXPLORE_NEXUS_LAB-26394D?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Open the NEXUS LAB project website" width="470"></a>

Discover the project introduction, presentation, and latest information.

</div>

---

<div align="center">

**HOST A PRIVATE ROOM**

<a href="https://github.com/kzlca/nexus-lab-host"><img src="https://img.shields.io/badge/GET_THE_HOST_APP-SET_UP_YOUR_OWN_ROOM-2E8B57?style=for-the-badge&logo=github&logoColor=white" alt="Get the NEXUS LAB Host App to host a private room" width="470"></a>

Download the separate Host App to create a private LAN room. Other participants join through their browsers.

</div>

### First launch and browser caching

The compressed Web build is now approximately **60–70 MB**. On your first visit, your browser downloads the game assets before the workspace can open. Keep the page open until loading is complete.

NEXUS LAB uses a Progressive Web App service worker to help make future visits faster. Once the service worker is installed and the assets have loaded, supported browsers can reuse locally cached files instead of downloading the entire game again. Cached files may still be removed by browser storage management, private-browsing sessions, or manual site-data clearing. A new game release may also refresh the cached version.

For the best experience, use an up-to-date desktop browser with WebAssembly and WebGL 2 enabled.

## Multiplayer

NEXUS LAB's current multiplayer design is **private-network (LAN) hosting**. It is not a public Internet matchmaking service.

A multiplayer session has two roles:

- **Host computer:** runs the separate NEXUS LAB Host App. This local service starts and manages the room coordinator and secure LAN connection.
- **Guest computers:** open the public NEXUS LAB game in their browsers and join the host. Guests do not install the Host App.

All players must be connected to the same trusted local network or to a private VPN that connects their networks.

### Important: Separate Host App

The Host App is now distributed in its own repository: **[NEXUS LAB Host](https://github.com/kzlca/nexus-lab-host)**. That repository provides Linux and Windows preview downloads, checksum-verification instructions, and the complete host/guest setup guide. The current preview packages are temporary GitHub Actions artifacts and expire on **January 16, 2027**; permanent Release assets will replace them after acceptance testing.

The Host App is a separate host-only service, not another game client. The **Host on LAN** control is intentionally not shown in the public GitHub Pages game. Hosting is started from the Host App; the browser game provides the guest **Join Host** flow.

### How LAN joining works

With the Host App installed:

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
- [x] Separate Host App repository with Linux and Windows preview packages and a full setup guide.
- [ ] End-to-end multiplayer verification between two separate computers on a LAN.

Use the **PLAY NOW** button at the top of this page to launch NEXUS LAB.
