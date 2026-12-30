<p align="center">
  <img src="public/cover.jpeg" width="700" alt="Typing Speed Test">
</p>

# Typing Speed Test

[![build](https://github.com/remarkablegames/typing-speed-test/actions/workflows/build.yml/badge.svg)](https://github.com/remarkablegames/typing-speed-test/actions/workflows/build.yml)
[![test](https://github.com/remarkablegames/typing-speed-test/actions/workflows/test.yml/badge.svg)](https://github.com/remarkablegames/typing-speed-test/actions/workflows/test.yml)
[![codecov](https://codecov.io/gh/remarkablegames/typing-speed-test/graph/badge.svg?token=DEr2eVeqdz)](https://codecov.io/gh/remarkablegames/typing-speed-test)

⌨️ Find your rhythm. Test your typing speed in 15, 30, or 60 seconds and track your WPM, accuracy, and personal bests.

Play in your browser:

- [Wavedash](https://wavedash.com/games/typing-speed-test)
- [itch.io](https://remarkablegames.itch.io/typing-speed-test)
- [remarkablegames](https://remarkablegames.org/typing-speed-test/)

Or download for desktop:

- [Windows](https://github.com/remarkablegames/typing-speed-test/releases/latest/download/windows.zip)
- [macOS](https://github.com/remarkablegames/typing-speed-test/releases/latest/download/macos.zip)
- [Linux](https://github.com/remarkablegames/typing-speed-test/releases/latest/download/linux.zip)

Read the [blog post](https://remarkablegames.org/posts/typing-speed-test/).

## How to Play

1. Choose a 15, 30, or 60-second round.
2. Start typing the words shown. The timer starts when you type your first letter.
3. Press <kbd>Space</kbd> to move to the next word.
4. Press <kbd>Backspace</kbd> to fix mistakes.
5. Keep typing until time runs out, then review your WPM, accuracy, and personal best.

## Features

- 15/30/60-second rounds.
- Live WPM, accuracy, and countdown.
- 3-line, auto-scrolling word display.
- <kbd>Space</kbd> to commit.
- <kbd>Backspace</kbd> to fix or restore previous words.
- WPM uses correct characters (including implied spaces); accuracy uses letter keystrokes.
- Best scores for each round length are saved in your browser.
- Accessible and responsive UI with light/dark mode.

## Credits

- Sounds from [websfx](https://github.com/remarkablemark/websfx)

## Prerequisites

[nvm](https://github.com/nvm-sh/nvm#installing-and-updating):

```sh
brew install nvm
```

## Install

Clone the repository:

```sh
git clone https://github.com/remarkablegames/typing-speed-test.git
cd typing-speed-test
```

Install the dependencies:

```sh
npm install
```

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the game in development mode.

Open [http://127.0.0.1:5173](http://127.0.0.1:5173) to view it in the browser.

The page will reload if you make edits.

You will also see any errors in the console.

### `npm run build`

Builds the game for production to the `dist` folder.

It correctly bundles in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.

Your game is ready to be deployed!

### `npm run lint`

Checks the code quality.

### `npm run lint:tsc`

Checks for type errors.

### `npm test`

Runs the tests.

## License

[MIT](LICENSE)
