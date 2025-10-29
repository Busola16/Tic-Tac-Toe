function startGame(level) {
  const boardEl = document.getElementById("board");
  const status = document.getElementById("status");
  const userScoreEl = document.getElementById("userScore");
  const computerScoreEl = document.getElementById("computerScore");
  const restartBtn = document.getElementById("restart");

  const cells = Array(9).fill(null);
  let currentPlayer = "X";
  let gameOver = false;
  let aiThinking = false;

  let userScore = parseInt(localStorage.getItem("userScore") || "0");
  let computerScore = parseInt(localStorage.getItem("computerScore") || "0");

  userScoreEl.textContent = userScore;
  computerScoreEl.textContent = computerScore;

  boardEl.innerHTML = "";
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.dataset.index = i;
    cell.addEventListener("click", () => makeMove(i));
    boardEl.appendChild(cell);
  }

  status.textContent = "Your turn (X)";

  restartBtn.addEventListener("click", () => {
    localStorage.setItem("userScore", userScore);
    localStorage.setItem("computerScore", computerScore);
    startGame(level);
  });

  function makeMove(index) {
    if (gameOver || aiThinking || currentPlayer !== "X" || cells[index]) return;

    cells[index] = "X";
    render();

    if (checkWinner(cells, "X")) {
      status.textContent = "You win! 🎉";
      userScore++;
      updateScores();
      gameOver = true;
      return;
    }

    if (isBoardFull(cells)) {
      status.textContent = "It's a draw!";
      gameOver = true;
      return;
    }

    currentPlayer = "O";
    status.textContent = "Computer thinking...";
    aiThinking = true;
    setTimeout(() => {
      computerMove(level);
      aiThinking = false;
    }, 400);
  }

  function computerMove(level) {
    if (gameOver) return;

    let move = null;

    if (level === "easy") {
      const empty = emptyIndices(cells);
      move = empty[Math.floor(Math.random() * empty.length)];
    } else if (level === "medium") {
      move = findWinningMove(cells, "O") ?? findWinningMove(cells, "X");
      if (move == null) {
        const empty = emptyIndices(cells);
        move = empty[Math.floor(Math.random() * empty.length)];
      }
    } else if (level === "hard") {
      const result = minimax([...cells], "O");
      move = result.index;
    }

    cells[move] = "O";
    render();

    if (checkWinner(cells, "O")) {
      status.textContent = "Computer wins 💻";
      computerScore++;
      updateScores();
      gameOver = true;
      return;
    }

    if (isBoardFull(cells)) {
      status.textContent = "It's a draw!";
      gameOver = true;
      return;
    }

    currentPlayer = "X";
    status.textContent = "Your turn (X)";
  }

  function updateScores() {
    userScoreEl.textContent = userScore;
    computerScoreEl.textContent = computerScore;
    localStorage.setItem("userScore", userScore);
    localStorage.setItem("computerScore", computerScore);
  }

  function render() {
    boardEl.querySelectorAll(".cell").forEach((cell, i) => {
      cell.textContent = cells[i] || "";
    });
  }

  function isBoardFull(board) {
    return board.every(Boolean);
  }

  function emptyIndices(board) {
    return board.map((v, i) => (v ? null : i)).filter(v => v !== null);
  }

  function checkWinner(board, player) {
    const wins = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];
    return wins.some(combo => combo.every(i => board[i] === player));
  }

  function findWinningMove(board, player) {
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        const copy = [...board];
        copy[i] = player;
        if (checkWinner(copy, player)) return i;
      }
    }
    return null;
  }

  function minimax(newBoard, player) {
    if (checkWinner(newBoard, "X")) return { score: -10 };
    if (checkWinner(newBoard, "O")) return { score: 10 };
    const avail = emptyIndices(newBoard);
    if (avail.length === 0) return { score: 0 };

    const moves = [];
    for (let i of avail) {
      const move = { index: i };
      newBoard[i] = player;
      const result = minimax(newBoard, player === "O" ? "X" : "O");
      move.score = result.score;
      newBoard[i] = null;
      moves.push(move);
    }

    if (player === "O") {
      return moves.reduce((best, m) => (m.score > best.score ? m : best));
    } else {
      return moves.reduce((best, m) => (m.score < best.score ? m : best));
    }
  }
}