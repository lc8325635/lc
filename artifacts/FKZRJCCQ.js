import {
  ClassNames,
  Url,
  html,
  md5,
  preact_exports,
  string_exports,
  styles_exports
} from "./chunks/2IFYOMZM.js";
import "./chunks/U4FYQBOV.js";

// js/applets/quiz/crossword/Cell.js
var Cell = class {
  constructor(x, y, name) {
    this.x = x;
    this.y = y;
    this.name = name;
    this.ordinal = null;
  }
};

// js/applets/quiz/crossword/Question.js
var Question = class {
  constructor(id, pojo, isVertical) {
    this.id = id;
    this.x = pojo.x;
    this.y = pojo.y;
    this.ordinal = pojo.ordinal;
    this.length = pojo.length;
    this.isVertical = isVertical;
    this.clue = pojo.clue;
    this.answer = pojo.answer;
    this.cellNames = [];
  }
};

// js/applets/quiz/crossword/Board.js
var Board = class {
  constructor(crossword) {
    this.width = crossword.width;
    this.height = crossword.height;
    this.cellsByAddr = new Array(this.width * this.height).fill(null);
    this.cellsByName = {};
    this.questions = [];
    for (const pojo of crossword.across) {
      const question = new Question(this.questions.length, pojo, false);
      this.questions.push(question);
    }
    for (const pojo of crossword.down) {
      const question = new Question(this.questions.length, pojo, true);
      this.questions.push(question);
    }
    this.questions.sort((a, b) => a.ordinal - b.ordinal);
    for (const question of this.questions) {
      this.writeQuestion(question);
    }
  }
  #getOrCreateCell(x, y) {
    const addr = y * this.width + x;
    if (!this.cellsByAddr[addr]) {
      const name = `${y}`.padStart(2, "0") + `${x}`.padStart(2, "0");
      const cell = new Cell(x, y, name);
      this.cellsByAddr[addr] = cell;
      this.cellsByName[name] = cell;
    }
    return this.cellsByAddr[addr];
  }
  getCellByName(name) {
    return this.cellsByName[name];
  }
  getCell(x, y) {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      return this.cellsByAddr[y * this.width + x];
    } else {
      return null;
    }
  }
  writeQuestion(question) {
    let x = question.x;
    let y = question.y;
    this.#getOrCreateCell(x, y).ordinal = question.ordinal;
    for (let i = 0; i < question.length; i += 1) {
      let cell = this.#getOrCreateCell(x, y);
      question.cellNames.push(cell.name);
      x += question.isVertical ? 0 : 1;
      y += question.isVertical ? 1 : 0;
    }
  }
};

// js/applets/quiz/crossword/CrosswordGrid.js
var CrosswordGrid = class extends preact_exports.Component {
  #inputRefs = {};
  #isVertical = true;
  #lastScore = null;
  constructor(props) {
    super(props);
    this.state = {
      cellLetters: {},
      correctCells: {}
    };
  }
  async #loadCrossword(url) {
    url = Url.from(url);
    const crossword = await url.fetchJson();
    this.setState({
      letters: {},
      correctCells: {}
    });
  }
  componentDidMount() {
  }
  componentWillUnmount() {
  }
  #getCellLetters() {
    const results = {};
    for (const [cellName, inputElement] of Object.entries(this.#inputRefs)) {
      results[cellName] = inputElement.value;
    }
    return results;
  }
  #getCorrectCells(cellLetters) {
    const board = this.props.board;
    const correct = {};
    let score = 0;
    for (const question of board.questions) {
      let answer = "";
      for (const cellName of question.cellNames) {
        answer += cellLetters[cellName] ?? " ";
      }
      if (!answer.includes(" ")) {
        const expected = string_exports.decodeAnswer(question.answer);
        if (answer === expected) {
          for (const cellName of question.cellNames) {
            correct[cellName] = true;
          }
          score += 1;
        }
      }
    }
    return { correct, score };
  }
  #reportScore(score) {
    if (this.#lastScore === score) return;
    this.#lastScore = score;
    this.props.onScore?.(score);
  }
  #moveTo(x, y) {
    const board = this.props.board;
    const nextCell = board.getCell(x, y);
    if (!nextCell) return false;
    this.#inputRefs[nextCell.name]?.focus();
    return true;
  }
  #move(x, y, step, isVertical = void 0) {
    if (isVertical === void 0) {
      isVertical = this.#isVertical;
    }
    let ok = true;
    if (isVertical) {
      ok = this.#moveTo(x, y + step);
    } else {
      ok = this.#moveTo(x + step, y);
    }
    this.#isVertical = ok ? isVertical : !isVertical;
    return ok;
  }
  #onInputKeyDown = (event) => {
    event.preventDefault();
    const key = event.key;
    const board = this.props.board;
    const name = event.target.name;
    const cell = board.getCellByName(name);
    if (key === "Delete") {
      this.#move(cell.x, cell.y, 1);
      event.target.value = " ";
    } else if (key === "Backspace") {
      this.#move(cell.x, cell.y, -1);
      event.target.value = " ";
    } else if (key === "ArrowUp") {
      this.#move(cell.x, cell.y, -1, true);
    } else if (key === "ArrowDown") {
      this.#move(cell.x, cell.y, 1, true);
    } else if (key === "ArrowLeft") {
      this.#move(cell.x, cell.y, -1, false);
    } else if (key === "ArrowRight") {
      this.#move(cell.x, cell.y, 1, false);
    } else if (key.length === 1) {
      const letter = key.toUpperCase();
      if (!this.#move(cell.x, cell.y, 1)) {
        this.#move(cell.x, cell.y, 1);
      }
      event.target.value = letter;
    }
    const cellLetters = this.#getCellLetters();
    const { correct: correctCells, score } = this.#getCorrectCells(cellLetters);
    this.#reportScore(score);
    this.setState({ cellLetters, correctCells });
  };
  #renderCell(key, cell) {
    const cellLetters = this.state.cellLetters;
    const correctCells = this.state.correctCells;
    let classNames = new ClassNames("letter", "handwritten");
    if (this.state.correctCells[cell.name]) {
      classNames.add("correct");
    }
    const setInputRef = (node) => {
      if (!node) return;
      const cellName = node.getAttribute("name");
      this.#inputRefs[cellName] = node;
    };
    const ordinal = cell.ordinal ? html`
            <span class="ordinal">${cell.ordinal}</span>
        ` : null;
    return html`
            <td key=${cell.name}>
                ${ordinal}
                <input
                    ref=${setInputRef}
                    class=${classNames.toString()}
                    type="text"
                    name=${cell.name}
                    value=${cellLetters[cell.name] ?? " "}
                    maxlength="1"
                    onKeyDown=${this.#onInputKeyDown}
                />
            </td>
        `;
  }
  render() {
    this.#inputRefs = {};
    const board = this.props.board;
    if (!board) return null;
    const rows = [];
    for (let y = 0; y < board.height; y += 1) {
      const row = [];
      for (let x = 0; x < board.width; x += 1) {
        const key = `${x},${y}`;
        const cell = board.getCell(x, y);
        const element = cell ? this.#renderCell(key, cell) : html`
                    <td key=${key}></td>
                `;
        row.push(element);
      }
      rows.push(html`
                <tr>${row}</tr>
            `);
    }
    return html`
            <div class="crossword-grid">
                <table>${rows}</table>
            </div>
        `;
  }
};

// js/applets/quiz/crossword/Crossword.js
var Crossword = class extends preact_exports.Component {
  constructor(props) {
    super(props);
    this.state = {
      board: null
    };
  }
  componentDidMount() {
    const board = new Board(this.props.q);
    this.setState({ board });
  }
  componentWillUnmount() {
  }
  render() {
    const board = this.state.board;
    if (!board) return null;
    const across = [];
    const down = [];
    for (const question of board.questions) {
      const clueList = question.isVertical ? down : across;
      clueList.push(html`
                <li value=${question.ordinal}>
                    ${question.clue}
                </li>
            `);
    }
    return html`
            <div class="crossword">
                <${CrosswordGrid} board=${this.state.board} onScore=${this.props.onScore} />
                <div class="pico clue-grid">
                    <div class="clue-pane">
                        <div class="clue-heading">Across</div>
                        <ol class="clue-list">${across}</ol>
                    </div>
                    <div class="clue-pane">
                        <div class="clue-heading">Down</div>
                        <ol class="clue-list">${down}</ol>
                    </div>
                </div>
            </div>
        `;
  }
};

// js/applets/quiz/wordsearch/Cell.js
var Cell2 = class {
  constructor(letter) {
    this.letter = letter;
    this.used = false;
  }
};

// js/applets/quiz/wordsearch/Question.js
var Question2 = class {
  constructor(answer, clue) {
    this.answer = answer;
    this.clue = clue;
    this.cells = [];
  }
  get length() {
    return this.answer.length;
  }
};

// js/applets/quiz/wordsearch/Board.js
var DIRECTIONS = [
  [1, 0],
  // left to right
  [0, 1],
  // top to bottom
  [1, 1]
  // diagonally down-right
];
var Board2 = class {
  constructor(wordsearch) {
    this.size = wordsearch.size;
    this.entries = wordsearch.entries;
    this.numCells = this.size * this.size;
    this.cells = [];
    for (const row of wordsearch.rows) {
      for (const letter of row) {
        this.cells.push(new Cell2(letter));
      }
    }
    this.questions = this.#createQuestions();
  }
  getCell(x, y) {
    return this.cells[y * this.size + x];
  }
  #createQuestions() {
    const questions = [];
    for (const entry of this.entries) {
      const answer = string_exports.decodeAnswer(entry.answer);
      questions.push(new Question2(answer, entry.clue));
    }
    questions.sort((a, b) => b.answer.length - a.answer.length);
    for (const question of questions) {
      question.cells = this.#findAnswer(question.answer);
    }
    return questions.filter((question) => question.cells.length > 0);
  }
  // Search the grid for where an answer has been placed.
  #findAnswer(answer) {
    for (let y = 0; y < this.size; y += 1) {
      for (let x = 0; x < this.size; x += 1) {
        for (const [dx, dy] of DIRECTIONS) {
          const cells = this.#matchAnswer(answer, x, y, dx, dy);
          if (cells) return cells;
        }
      }
    }
    return [];
  }
  #matchAnswer(answer, x, y, dx, dy) {
    const cells = [];
    for (let i = 0; i < answer.length; i += 1) {
      const cx = x + dx * i;
      const cy = y + dy * i;
      if (cx < 0 || cx >= this.size || cy < 0 || cy >= this.size) return null;
      const cell = this.getCell(cx, cy);
      if (cell.letter !== answer[i]) return null;
      cells.push(cell);
    }
    return cells;
  }
};

// js/applets/quiz/wordsearch/Wordsearch.js
var Wordsearch = class extends preact_exports.Component {
  #wrongTimer = null;
  constructor(props) {
    super(props);
    this.state = {
      board: null,
      questionNumber: 0,
      wrongCell: null,
      wrongTick: 0
    };
  }
  componentDidMount() {
    const board = new Board2(this.props.q);
    this.setState({ board });
  }
  componentWillUnmount() {
    if (this.#wrongTimer) window.clearTimeout(this.#wrongTimer);
  }
  #onCellClick = (index) => {
    const board = this.state.board;
    if (!board) return;
    const question = board.questions[this.state.questionNumber];
    if (!question) return;
    const cell = board.cells[index];
    if (question.cells.includes(cell)) {
      for (const letterCell of question.cells) {
        letterCell.used = true;
      }
      if (this.#wrongTimer) {
        window.clearTimeout(this.#wrongTimer);
        this.#wrongTimer = null;
      }
      const questionNumber = this.state.questionNumber + 1;
      this.setState({ questionNumber, wrongCell: null });
      this.props.onScore?.(questionNumber);
    } else if (!cell.used) {
      this.#showWrong(index);
    }
  };
  #showWrong(index) {
    if (this.#wrongTimer) window.clearTimeout(this.#wrongTimer);
    this.setState({
      wrongCell: index,
      wrongTick: this.state.wrongTick + 1
    });
    this.#wrongTimer = window.setTimeout(() => {
      this.#wrongTimer = null;
      this.setState({ wrongCell: null });
    }, 500);
  }
  #renderCell(x, y) {
    const board = this.state.board;
    const index = y * board.size + x;
    const cell = board.cells[index];
    const isWrong = this.state.wrongCell === index;
    const classNames = new ClassNames("letter");
    let key = index;
    let content = cell.used ? "" : cell.letter;
    if (cell.used) {
      classNames.add("used");
    }
    if (isWrong) {
      classNames.add("wrong");
      content = "\u2717";
      key = `${index}-${this.state.wrongTick}`;
    }
    return html`
            <td
                key=${key}
                class=${classNames.toString()}
                onClick=${() => this.#onCellClick(index)}
            >${content}</td>
        `;
  }
  #renderQuestion() {
    const board = this.state.board;
    const questionNumber = this.state.questionNumber;
    const question = board.questions[questionNumber];
    if (!question) {
      return html`
                <div class="question done">
                    <p>Well done! You found all the words.</p>
                </div>
            `;
    }
    return html`
            <div class="question">
                <div class="question-progress">
                    Wordsearch question ${questionNumber + 1} of ${board.questions.length}
                </div>
                <p class="clue">${question.clue}</p>
                <div class="question-hint">(${question.answer.length} letters)</div>
            </div>
        `;
  }
  render() {
    const board = this.state.board;
    if (!board) return null;
    const rows = [];
    for (let y = 0; y < board.size; y += 1) {
      const row = [];
      for (let x = 0; x < board.size; x += 1) {
        row.push(this.#renderCell(x, y));
      }
      rows.push(html`
                <tr key=${y}>${row}</tr>
            `);
    }
    return html`
            <div class="wordsearch">
                ${this.#renderQuestion()}
                <table>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        `;
  }
};

// js/applets/quiz/multichoice/Multichoice.js
var Multichoice = class extends preact_exports.Component {
  constructor(props) {
    super(props);
    this.state = {
      selected: null
    };
  }
  static getDerivedStateFromProps(props, state) {
    return {
      uid: md5(props.q),
      question: props.q,
      answers: props.a.slice(),
      answerIndex: props.answer,
      selected: state.selected ?? null
    };
  }
  componentDidMount() {
  }
  componentWillUnmount() {
  }
  #onClickRadio = (event) => {
    if (this.state.selected !== null) return;
    const optionNumber = Number(event.target.value);
    this.setState({ selected: optionNumber });
    this.props.onScore?.(optionNumber === this.state.answerIndex ? 1 : 0);
  };
  render() {
    const answerElements = [];
    const answers = this.state.answers.slice(0, 16);
    const answerIndex = this.state.answerIndex;
    const selected = this.state.selected;
    const answered = selected !== null;
    for (let i = 0; i < answers.length; i += 1) {
      const key = i;
      if (!answered) {
        answerElements.push(html`
                    <li>
                        <label>
                            <input type="radio"
                                key=${key}
                                name=${this.state.uid}
                                value=${i}
                                onClick=${this.#onClickRadio}
                                />
                            ${answers[i]}
                        </label>
                    </li>
                `);
      } else if (i === answerIndex) {
        answerElements.push(html`
                    <li className="correct">
                        <span class="tick-cross">✔</span>
                        ${answers[i]}
                    </li>
                `);
      } else if (i === selected) {
        answerElements.push(html`
                    <li className="incorrect">
                        <span class="tick-cross">✗</span>
                        ${answers[i]}
                    </li>
                `);
      } else {
        answerElements.push(html`
                    <li>
                        <span class="tick-cross"></span>
                        ${answers[i]}
                    </li>
                `);
      }
    }
    return html`
            <div class="multichoice">
                <p>${this.state.question}</p>
                <ul>${answerElements}</ul>
            </div>
        `;
  }
};

// js/applets/quiz/matchbox/Matchbox.js
var Matchbox = class extends preact_exports.Component {
  #lastScore = null;
  constructor(props) {
    super(props);
    const q = props.q;
    this.correct = string_exports.decodeAnswer(q.answer).split(",").map(Number);
    const order = q.definitions.map((_, index) => index);
    const solved = order.every((value, index) => value === this.correct[index]);
    this.state = {
      order,
      turnsLeft: q.turns,
      finished: solved,
      solved,
      swapping: null
    };
  }
  componentDidMount() {
    this.#reportScore(this.#countCorrect(this.state.order));
  }
  #countCorrect(order) {
    let count = 0;
    for (let i = 0; i < order.length; i += 1) {
      if (order[i] === this.correct[i]) count += 1;
    }
    return count;
  }
  #reportScore(score) {
    if (this.#lastScore === score) return;
    this.#lastScore = score;
    this.props.onScore?.(score);
  }
  #onSwap = (index) => {
    if (this.state.finished) return;
    const order = this.state.order.slice();
    const temp = order[index];
    order[index] = order[index + 1];
    order[index + 1] = temp;
    const turnsLeft = this.state.turnsLeft - 1;
    const correct = this.#countCorrect(order);
    const solved = correct === order.length;
    const finished = solved || turnsLeft <= 0;
    this.setState({ order, turnsLeft, finished, solved, swapping: index });
    this.#reportScore(solved ? order.length : correct);
  };
  #renderRow(index) {
    const q = this.props.q;
    const { order, finished, solved, swapping } = this.state;
    const isCorrect = order[index] === this.correct[index];
    const isLast = index === q.words.length - 1;
    const wordClassNames = new ClassNames("word");
    const definitionClassNames = new ClassNames("definition");
    if (solved) {
      wordClassNames.add("correct");
      definitionClassNames.add("correct");
    } else if (finished) {
      wordClassNames.add(isCorrect ? "correct" : "incorrect");
      definitionClassNames.add(isCorrect ? "correct" : "incorrect");
    }
    if (swapping === index) definitionClassNames.add("swap-up");
    else if (swapping === index - 1) definitionClassNames.add("swap-down");
    return html`
            <div key=${`row-${index}`} class="matchbox-row">
                <div class=${wordClassNames.toString()}>${q.words[index]}</div>
                <div
                    class=${definitionClassNames.toString()}
                    onAnimationEnd=${() => this.setState({ swapping: null })}
                >${q.definitions[order[index]]}</div>
                <div class="swap">
                    ${isLast ? null : html`
                        <button
                            type="button"
                            disabled=${finished}
                            title="Swap with the definition below"
                            onClick=${() => this.#onSwap(index)}
                        >↓</button>
                    `}
                </div>
            </div>
        `;
  }
  render() {
    const q = this.props.q;
    const { turnsLeft, finished, solved } = this.state;
    const rows = q.words.map((_, index) => this.#renderRow(index));
    let message = null;
    if (solved) {
      message = html`<div class="matchbox-message">Well done!</div>`;
    } else if (finished) {
      message = html`<div class="matchbox-message">Out of turns.</div>`;
    }
    return html`
            <div class="matchbox">
                <div class="matchbox-rows">${rows}</div>
                <div class="matchbox-status">
                    Turns left: ${turnsLeft}
                    ${message}
                </div>
            </div>
        `;
  }
};

// js/applets/quiz/Quiz.js
var Quiz = class extends preact_exports.Component {
  constructor(props) {
    super(props);
    this.state = {
      questions: props.questions,
      scores: (props.questions ?? []).map(() => 0)
    };
  }
  componentDidMount() {
  }
  componentWillUnmount() {
  }
  #onScore(index, score) {
    this.setState((state) => {
      const scores = state.scores.slice();
      if (scores[index] === score) return null;
      scores[index] = score;
      return { scores };
    });
  }
  #getTotal(question) {
    switch (question.type) {
      case "crossword":
        return question.across.length + question.down.length;
      case "wordsearch":
        return question.entries.length;
      case "mc":
        return 1;
      case "matchbox":
        return question.words.length;
      default:
        throw new Error(`Invalid question type: ${question.type}`);
    }
  }
  #renderQuestion(question, index) {
    const qtype = question.type;
    const onScore = (score) => this.#onScore(index, score);
    switch (qtype) {
      case "crossword":
        return html`<${Crossword} q=${question} onScore=${onScore} />`;
      case "wordsearch":
        return html`<${Wordsearch} q=${question} onScore=${onScore} />`;
      case "mc":
        return html`<${Multichoice} q=${question.q} a=${question.a} answer=${question.answer} onScore=${onScore} />`;
      case "matchbox":
        return html`<${Matchbox} q=${question} onScore=${onScore} />`;
      default:
        throw new Error(`Invalid question type: ${qtype}`);
    }
  }
  render() {
    styles_exports.loadCss({ path: `js/applets/quiz/quiz.css`, content: `@keyframes wordsearch-wrong {
    0%, 100% { background-color: #fff; }
    50% { background-color: #f66; }
}

@keyframes matchbox-swap-up {
    from { transform: translateY(100%); }
}

@keyframes matchbox-swap-down {
    from { transform: translateY(-100%); }
}

div.quiz {
    & div.quiz-score {
        margin-top: 1rem;
        text-align: center;
        font-weight: bold;
    }

    & div.multichoice {
        & ul {
            list-style-type: none;
        }

        & li.correct {
            color: green;
        }

        & li.incorrect {
            color: red;
        }

        label {
            margin: 0;
            border: 0;
            padding: 0;
        }

        input[type="radio"], span.tick-cross {
            display: inline-block;
            margin: 0;
            border: 0;
            padding: 0;
            width: 2rem;
            text-align: center;
        }
    }

    & div.crossword {
        display: flex;
        flex-flow: column nowrap;
        justify-content: center;
        align-items: center;
        padding: 1rem;

        div.keyboard {
            text-align: center;
        }

        table {
            border-collapse: collapse;
            background: black;
        }

        td {
            position: relative;
            text-align: center;
            vertical-align: middle;
            margin: 0;
            padding: 0;

            & span.ordinal {
                position: absolute;
                top: 0;
                left: 0;
                padding: 2px;
                font-size: 50%;
                z-index: 10;
            }

            & input.letter {
                font-family: hand;
                display: block;
                width: 2rem;
                height: 2rem;
                color: #000;
                margin: 0;
                border: 1px solid black;
                background-color: #fff;
                padding: 0;
                text-align: center;
                caret-color: transparent;
                outline: none;
                transition: background-color 1s ease-in-out;

                &:focus {
                    outline: 1px solid red;
                    animation: flash 1s infinite ease-in-out;
                }
            }

            & input.letter.correct {
                background-color: #cfc;
            }
        }

        div.clue-grid {
            margin-top: 1rem;
            display: grid;
            grid-template-columns: 1fr 1fr; /* \u4E24\u5217\u5404\u5360 50% */
            gap: 1rem; /* \u53EF\u9009\uFF1A\u8BBE\u7F6E\u4E24\u5217\u4E4B\u95F4\u7684\u95F4\u8DDD */
        }

        div.clue-pane {
            border: 1px solid white;
            font-size: small;
        }

        div.clue-heading {
            font-weight: bold;
            margin-bottom: 1rem;
            text-align: center;
        }

        ol li::marker {
            font-weight: bold;
        }

        span.ordinal {
            font-weight: bold;
        }

        @media print {
            div.crossword-grid { break-inside: avoid; }
            div.clue-grid { break-inside: avoid; }
        }
    }

    & div.wordsearch {
        display: flex;
        flex-flow: column nowrap;
        justify-content: center;
        align-items: center;
        padding: 1rem;
        
        table {
            border-collapse: collapse;
            background: white;
            color: black;
            transition: background-color 0.25s ease-in-out;
        }

        td {
            border: 1px solid black;
            width: 2rem;
            height: 2rem;
            text-align: center;
            vertical-align: middle;
            cursor: pointer;
            user-select: none;
        }

        td:hover {
            background-color: yellow;
        }

        td.used {
            background-color: #cfc;
            cursor: default;
        }

        td.used:hover {
            background-color: #cfc;
        }

        td.wrong {
            animation: wordsearch-wrong 0.4s ease-in-out;
        }

        div.question {
            margin-top: 1rem;
            text-align: center;
        }

        div.question-progress {
            font-size: small;
        }

        p.clue {
            margin: 0.5rem 0 0 0;
        }

        div.question-hint {
            font-size: small;
        }
    }

    & div.matchbox {
        margin: 1rem 0;

        div.matchbox-rows {
            display: grid;
            grid-template-columns: 30% 1fr auto;
            grid-auto-rows: 1fr; /* every definition box is the same height */
            column-gap: 0.5rem;
            align-items: stretch;
        }

        div.matchbox-row {
            display: contents;
        }

        div.word {
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
        }

        div.definition {
            display: flex;
            align-items: center;
            padding: 0.25rem 0.75rem;
            border: 1px solid #888;
            background-color: #fff;
            color: #000;
        }

        div.correct {
            border-color: green;
            background-color: #cfc;
            color: green;
        }

        div.incorrect {
            border-color: red;
            background-color: #fdd;
            color: red;
        }

        div.definition.swap-up {
            animation: matchbox-swap-up 0.2s ease;
        }

        div.definition.swap-down {
            animation: matchbox-swap-down 0.2s ease;
        }

        div.swap {
            display: flex;
            align-items: center;
            justify-content: center;
        }

        div.swap button {
            min-width: 3rem;
            min-height: 3rem;
            margin: 0;
            padding: 0;
            line-height: 1;
            font-size: 1.5rem;
        }

        div.matchbox-status {
            margin-top: 0.5rem;
            text-align: center;
        }

        div.matchbox-message {
            font-weight: bold;
            margin-top: 0.25rem;
        }
    }
}
` });
    const elements = [];
    const questions = this.state.questions;
    if (!questions) return null;
    let score = 0;
    let total = 0;
    for (let index = 0; index < questions.length; index += 1) {
      total += this.#getTotal(questions[index]);
      score += this.state.scores[index] ?? 0;
      elements.push(this.#renderQuestion(questions[index], index));
    }
    return html`
            <div class="quiz">
                ${elements}
                <div class="quiz-score">Score: ${score} / ${total}</div>
            </div>
        `;
  }
};

// js/applets/quiz/entrypoint.js
var entrypoint_default = Quiz;
export {
  entrypoint_default as default
};
