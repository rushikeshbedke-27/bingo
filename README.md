# Bingo Night

Needs Node.js 20+ and internet for the first install.

## Play
In this folder, on ONE laptop: `npm start`
- Same Wi-Fi: other laptops open the "Same Wi-Fi" address it prints (allow Node in the firewall).
- Different networks: keep it running, open a second terminal, run `npm run share`, and send friends the trycloudflare.com link.

One player creates a room, others join, the host starts. Players take turns calling a number from 1 to 25. First to 5 lines wins.
The server checks every turn. Rooms reset when the server stops.
