![Prince Rama draws a glowing bow beside a river and forest temples. Ramayana: The Forest Trials.](docs/images/ramayana-banner.webp)

# Ramayana · The Forest Trials

Explore Panchavati as **Prince Rama** in a third-person Three.js adventure. Defend the forest from five asuras, then follow the golden rings to discover Lakshmana’s cottage, the lotus lake, and the Godavari riverbank.

[**Play in your browser**](https://ramayana-forest-trials-hu7cfj.wanderingdolphin256.chatgpt.site)

![Schematic map showing Rama’s starting point, the leaf cottage, the lotus lake, and the Godavari bank.](docs/images/panchavati-map.webp)

## Defend Panchavati

- **Face your target.** Rama’s arrows fly in the direction he’s facing. Each asura takes two hits to defeat.
- **Watch for the orange glow.** Asuras glow before firing red arrows. Sidestep or take cover behind a tree or the cottage. A hit costs one of Rama’s three hearts.
- **Explore after victory.** Find all three landmarks to complete the explorer’s journal. The **Archery trials** menu also opens the original illustrated game.

## Controls

| Action | Desktop | Touch |
| --- | --- | --- |
| Move and face a direction | **WASD** or arrow keys | Directional pad |
| Look around | Drag or press **Q** / **E** | Drag |
| Run | Hold **Shift** while moving | |
| Shoot | **Space** or **Loose arrow** | **Loose arrow** |

## Run locally

From the repository root, start a static server.

```sh
python3 -m http.server 3000 --directory dist
```

Open [localhost:3000](http://localhost:3000) in a WebGL-capable browser. Three.js is bundled with the game.

## The Ramayana setting

Panchavati’s cottage, lotus lake, Godavari River, and wooded mountains draw on the *Valmiki Ramayana*. The map layout and encounters are original to the game. [Read Aranya Kanda, sarga 15](https://www.valmikiramayan.net/utf8/aranya/sarga15/aranyasans15.htm)
