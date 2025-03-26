# Setup

The program consists of two parts the backend and the the front end.
The backend is responsible for synchronizing data between players and keeping track of the

## Backend setup

1. navigate to the folder named BE.
2. run: `npm install`.

## Front end setup

1. navigate to the folder named FE.
2. run: `npm install`.

## Launch

To start the backend server

1.  navigate to the folder named BE.
2.  run `node index.js in the terminal`.

To start the frontend server

1.  navigate to the folder named FE.
2.  run `node server.js in the FE folder`.

The game will be running on localhost:/3000/

## Playing online

To access the game go to
`https://fe-pomsgarlus-projects.vercel.app`

# The game, "TANK"

The game is a free for all tank shooter.

Once the game starts it will last for 3 minutes. There are infinite rounds during this time. <br>

Controls:

-   `wasd` or `arrow keys` to move

-   `spacebar` to shoot

-   `tab` to see the scoreboard

-   `esc` to pause the game

## Lobby

The lobby is created based on the first-come first-serve basis.

-   Players can choose their name freely, and every game is unique since their playerId will be appended to their username.

-   The first to arrive at the menu screen will be set as the leader. If the lobby leader leaves, another leader will be appointed.

-   The game can be started by the lobby leader if 2-4 players have connected.

-   All players must submit their name, to indicate they are ready to start the match.

-   The leader must press "Start Game" to start the match.

-   An ongoing match can not be joined.

## Gameloop

-   Each match lasts 180 seconds.

-   During the match you must eradicate as many opponents as you can.

-   At the end of the 180 seconds the person with the highest score is the winner.

-   The score is calculated as follows: every shot that hits gets the shooter 10 score, every shot that kills gets the shooter 50 score.

-   When a tank gets shot 5 times, it blows up.

-   There can be infinite rounds during the time limit. If only one tank remains, a new round will begin. Rounds will happen until the timer runs out.

-   Movement is possible with WASD or arrow keys, shooting is possible with spacebar.

## Pause menu

To pause the game and access the pause menu press the "Escape" key. <br>

The pause menu brings up the following options

-   Resuming the game

-   Restarting the game

-   Quitting the game

When you Restart the game, all players will get a notification with the name of the player who did it. Scores, health, timer and your position will be set back to the starting position.
Quitting the game will end the game for everyone and again, a notification with the name who quit will be seen. All players will be redirected back to the lobby after 10 seconds have passed. <br>

## Player stats

To check the score of opponents, press the "tab" key, this will bring up the scoreboard for 5 seconds.

## Single player

In the single player mode you can choose to play against up to 3 NPC opponents. With the following difficulty settings

Easy -  slower speed, sometimes forgets to shoot. only shoots, when either left, right, below or above. moves to range and stops.
Medium - normal speed, always shoots if above or to the side, sometimes shoots when at an angle.
Hard - faster speed , very accurate always shoots, with a hight rate of fire.

in addition you can choose the engagement distance for each NPC opponent.

Close - 300 du
Medium - 400 du
Long - 500 du


npc actions sequence description

The standard action is to get a target, move to range stop and attack.

random moves will be introduced.

moves will be implemented by 

giving in actions as an array, with a duration, to determine the distance.


