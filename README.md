# agents-film: a Claude Code skill

Type one line. Claude makes an ad for your brand, entirely in code:

- 14 AI cursors build the film in a video editor (5 seconds), then the film plays full screen
- real 3D objects, light and camera moves
- music and sound effects are made by the skill (no stock audio or video)
- you get a **16:9** video and a **9:16** reel

```
/agents-film launch film for my chai cafe "Garam", Hinglish, end with "Comment CHAI"
```

## Install

You need: Claude Code, Node.js 20+, Python 3 with numpy (`pip3 install numpy`), and ffmpeg (`brew install ffmpeg` on Mac).

1. Put it in your skills folder:
   ```
   git clone https://github.com/shivang-pokar/agents-film ~/.claude/skills/agents-film
   ```
   No git? Use **Code → Download ZIP**, unzip it, rename the folder to `agents-film` and move it to `~/.claude/skills/`.
2. Open Claude Code in any folder and paste:
   ```
   I just installed the agents-film skill. Set up the studio in ./agents-studio and
   make a check sheet of the example to see that everything works. Then make my film:
   /agents-film <your brand and what it does>
   ```

The first setup downloads Remotion, three.js and a Chrome build for rendering. No API key.

## Good to know
- Claude Code itself needs a Claude plan or API credits.
- The agents and the editor are an **animation**. Don't tell people it's a live recording.
- The skill makes the film, the editor intro and the sound. It does not make a talking avatar or a voice.
- `examples/cred` is a **fan-made** concept. It is not made by, paid for or approved by CRED. CRED is a trademark of its owner. Use it to learn, not to post as a CRED ad.
- Making a film for a brand you don't work for? Keep the "Fan-made concept" label.
- Tested on an Intel Mac. On Windows use WSL (not tested).

## License
MIT, see [LICENSE](LICENSE). Remotion has its own license: free for individuals and small companies, larger companies need a paid one. See remotion.dev/license.
