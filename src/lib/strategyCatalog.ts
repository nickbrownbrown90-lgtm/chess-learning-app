import type { Square } from 'chess.js'
import type { PieceType } from './chessEngine'
import type { BilingualText } from './i18n'
import type { StrategyLessonId } from './progressStorage'

export type TacticTone =
  | 'fork'
  | 'pin'
  | 'skewer'
  | 'discovered'
  | 'snack'
  | 'danger'
  | 'mate'
  | 'gold'
  | 'castle'

export interface TacticArrow {
  from: Square
  to: Square
  tone: TacticTone
  dashed?: boolean
  curved?: boolean
}

export interface TacticSquareMark {
  square: Square
  tone: TacticTone
  badge?: string
}

export interface TacticVisualOverlay {
  arrows: readonly TacticArrow[]
  squares: readonly TacticSquareMark[]
}

export interface TrapHint {
  from: Square
  to: Square
  message: BilingualText
}

export interface StrategyDemo {
  title: BilingualText
  intro: BilingualText
  fen: string
  from: Square
  to: Square
  afterCaption: BilingualText
  overlay: TacticVisualOverlay
}

export interface StrategyPuzzle {
  id: string
  title: BilingualText
  prompt: BilingualText
  hint: BilingualText
  fen: string
  solutionFrom: Square
  solutionTo: Square
  trapHints: readonly TrapHint[]
  wrongMoveNudge: BilingualText
  successExplanation: BilingualText
  overlay: TacticVisualOverlay
}

export interface StrategyQuizOption {
  id: string
  label: BilingualText
  isCorrect: boolean
  feedback: BilingualText
}

export interface StrategyQuizQuestion {
  id: string
  question: BilingualText
  options: readonly [StrategyQuizOption, StrategyQuizOption, StrategyQuizOption]
}

export interface StrategyLesson {
  id: StrategyLessonId
  level: 1 | 2
  number: number
  pieceIcon: PieceType
  title: BilingualText
  shortSubtitle: BilingualText
  conceptSummary: BilingualText
  demo: StrategyDemo
  puzzles: readonly [StrategyPuzzle, StrategyPuzzle, StrategyPuzzle]
  quiz: readonly [StrategyQuizQuestion, StrategyQuizQuestion, StrategyQuizQuestion]
}

export interface ComingSoonLesson {
  id: string
  level: 2
  number: number
  pieceIcon: PieceType
  title: BilingualText
  shortSubtitle: BilingualText
}

export const STRATEGY_LESSONS: readonly StrategyLesson[] = [
  // =========================================================================
  // LEVEL 1 — LESSON 01: THE FORK
  // =========================================================================
  {
    id: 'l1-01-fork',
    level: 1,
    number: 1,
    pieceIcon: 'n',
    title: {
      en: 'The Fork — Double Trouble!',
      ja: 'フォーク・{両取|りょうど}り',
    },
    shortSubtitle: {
      en: 'Attack TWO pieces at once!',
      ja: '2つのコマをどうじにねらおう！',
    },
    conceptSummary: {
      en: 'A Fork is a sneaky super-move where one piece attacks two enemy pieces at the same time. Your opponent can only save one!',
      ja: 'フォークは、1つのコマで{敵|てき}のコマを2つどうじにねらう{技|わざ}だよ。{相手|あいて}は1つしか{逃|に}げられないよ！',
    },
    demo: {
      title: { en: 'Royal Knight Fork', ja: 'ロイヤル・ナイトフォーク' },
      intro: {
        en: 'Watch the White Knight jump to F6 to check the King AND attack the Queen at the same time!',
        ja: 'しろのナイトがF6にジャンプして、キングにチェックしながらクイーンもねらうよ！',
      },
      fen: '4k3/3q4/8/8/4N3/8/8/6K1 w - - 0 1',
      from: 'e4',
      to: 'f6',
      afterCaption: {
        en: 'Check! Because Black MUST save the King first, Louis wins the Queen on D7 next turn!',
        ja: 'チェック！{黒|くろ}はまずキングを{逃|に}がさないといけないから、つぎにD7のクイーンがとれるよ！',
      },
      overlay: {
        arrows: [
          { from: 'f6', to: 'e8', tone: 'fork' },
          { from: 'f6', to: 'd7', tone: 'fork' },
        ],
        squares: [
          { square: 'f6', tone: 'gold', badge: '!' },
          { square: 'e8', tone: 'fork', badge: '+' },
          { square: 'd7', tone: 'fork' },
        ],
      },
    },
    puzzles: [
      {
        id: 'l1-01-p1',
        title: { en: 'Sneaky Knight Fork', ja: 'しのびよるナイトフォーク' },
        prompt: {
          en: 'Jump your Knight to check the King AND attack the Rook on A8!',
          ja: 'ナイトをジャンプさせて、キングのチェックとA8のルークを{両取|りょうど}りしよう！',
        },
        hint: {
          en: 'Try landing on C7 — an L-jump away from both E8 and A8!',
          ja: 'C7にとんでみよう！E8のキングにもA8のルークにもLじでとどくよ。',
        },
        fen: 'r3k3/8/8/3N4/8/8/8/6K1 w - - 0 1',
        solutionFrom: 'd5',
        solutionTo: 'c7',
        trapHints: [],
        wrongMoveNudge: {
          en: 'Not a fork yet, Louis! Look for a Knight square that attacks BOTH E8 and A8.',
          ja: 'まだ{両取|りょうど}りじゃないよ、{琉偉|ルイ}！E8とA8のりょうほうをねらえるマスをさがそう。',
        },
        successExplanation: {
          en: 'Royal Fork! From C7 the Knight checks the King on E8 and forks the Rook on A8!',
          ja: 'すごい{両取|りょうど}り！C7からE8のキングにチェックして、A8のルークもねらえたよ！',
        },
        overlay: {
          arrows: [
            { from: 'c7', to: 'e8', tone: 'fork' },
            { from: 'c7', to: 'a8', tone: 'fork' },
          ],
          squares: [
            { square: 'c7', tone: 'gold', badge: '!' },
            { square: 'e8', tone: 'fork', badge: '+' },
            { square: 'a8', tone: 'fork' },
          ],
        },
      },
      {
        id: 'l1-01-p2',
        title: { en: 'Laser Queen Fork', ja: 'レーザークイーンの{両取|りょうど}り' },
        prompt: {
          en: 'Move your Queen to blast diagonal lasers at BOTH the King and Rook!',
          ja: 'クイーンを{動|うご}かして、ななめレーザーでキングとルークを{同時|どうじ}にねらおう！',
        },
        hint: {
          en: 'Slide straight up to D5 — safe from the Rook and hitting G8 and A8 diagonally!',
          ja: 'まっすぐD5へすすもう！ルークにとられず、G8とA8にななめからとどくよ。',
        },
        fen: 'r5k1/8/8/8/8/8/8/3Q2K1 w - - 0 1',
        solutionFrom: 'd1',
        solutionTo: 'd5',
        trapHints: [
          {
            from: 'd1',
            to: 'd8',
            message: {
              en: 'Watch out for the trap! On D8, the Black Rook on A8 slides across and captures your Queen!',
              ja: 'わなにきをつけて！D8にいくと、A8のルークによこからクイーンをとられてしまうよ！',
            },
          },
        ],
        wrongMoveNudge: {
          en: 'Almost! Find the safe middle square where your Queen hits G8 and A8 diagonally.',
          ja: 'おしいよ！G8とA8にななめからレーザーをとどかせる、あんぜんなマスをさがそう。',
        },
        successExplanation: {
          en: 'Laser Fork! From D5 your Queen safely checks the King on G8 and attacks the Rook on A8!',
          ja: 'ばっちり！D5からG8のキングにチェックしながら、A8のルークをねらえるよ！',
        },
        overlay: {
          arrows: [
            { from: 'd5', to: 'g8', tone: 'fork' },
            { from: 'd5', to: 'a8', tone: 'fork' },
          ],
          squares: [
            { square: 'd5', tone: 'gold', badge: '!' },
            { square: 'g8', tone: 'fork', badge: '+' },
            { square: 'a8', tone: 'fork' },
          ],
        },
      },
      {
        id: 'l1-01-p3',
        title: { en: 'Tiny Hero Pawn Fork', ja: 'ちいさな{勇者|ゆうしゃ}ポーンフォーク' },
        prompt: {
          en: 'Even a Pawn can fork! Push forward to attack BOTH the Knight and Rook.',
          ja: 'ポーンだってフォークできるよ！まえに{進|すす}んでナイトとルークを{同時|どうじ}にねらおう。',
        },
        hint: {
          en: 'Step your Pawn forward one square to D5!',
          ja: 'D4のポーンを1マスまえのD5にすすめよう！',
        },
        fen: '6k1/8/2n1r3/8/3P4/8/8/6K1 w - - 0 1',
        solutionFrom: 'd4',
        solutionTo: 'd5',
        trapHints: [],
        wrongMoveNudge: {
          en: 'Give that Pawn one strong step up to D5 to fork both big pieces!',
          ja: 'ポーンをD5にすすめると、ななめまえの2つをいっぺんにねらえるよ！',
        },
        successExplanation: {
          en: 'Tiny Hero Fork! On D5 the Pawn forks C6 and E6, and neither piece can safely take it!',
          ja: 'すごいね！D5のポーンがC6のナイトとE6のルークを{両取|りょうど}りしたよ！',
        },
        overlay: {
          arrows: [
            { from: 'd5', to: 'c6', tone: 'fork' },
            { from: 'd5', to: 'e6', tone: 'fork' },
          ],
          squares: [
            { square: 'd5', tone: 'gold', badge: '!' },
            { square: 'c6', tone: 'fork' },
            { square: 'e6', tone: 'fork' },
          ],
        },
      },
    ],
    quiz: [
      {
        id: 'l1-01-q1',
        question: { en: 'What is a "Fork" in chess?', ja: 'チェスの「フォーク」ってなに？' },
        options: [
          {
            id: 'a',
            label: {
              en: 'Attacking TWO pieces at the same time',
              ja: '2つのコマを{同時|どうじ}にねらうこと',
            },
            isCorrect: true,
            feedback: {
              en: 'Yes! One piece attacks two targets — double trouble!',
              ja: 'せいかい！1つのコマで2つねらう、スーパー{技|わざ}だよ！',
            },
          },
          {
            id: 'b',
            label: {
              en: 'Hiding your King behind pawns',
              ja: 'ポーンのうしろにキングをかくすこと',
            },
            isCorrect: false,
            feedback: {
              en: 'That sounds like castling! A Fork attacks two enemy pieces at once.',
              ja: 'それはキャスリングだね。フォークは2つのコマを{同時|どうじ}にこうげきすることだよ。',
            },
          },
          {
            id: 'c',
            label: {
              en: 'Moving a Pawn to the far row',
              ja: 'ポーンを{一番|いちばん}{上|うえ}まで{進|すす}めること',
            },
            isCorrect: false,
            feedback: {
              en: 'That is promotion! A Fork attacks two enemy pieces at once.',
              ja: 'それはプロモーションだね。フォークは2つどうじにねらう{技|わざ}だよ。',
            },
          },
        ],
      },
      {
        id: 'l1-01-q2',
        question: {
          en: 'Why is a Fork with CHECK extra powerful?',
          ja: 'チェックつきフォークがとくに{強|つよ}いのはなぜ？',
        },
        options: [
          {
            id: 'a',
            label: {
              en: 'Because your opponent gets extra points',
              ja: '{相手|あいて}がボーナス{点|てん}をもらえるから',
            },
            isCorrect: false,
            feedback: {
              en: 'Nope! Check puts the enemy King in danger so they have no choice.',
              ja: 'ちがうよ！チェックは{相手|あいて}のキングをあぶなくするよ。',
            },
          },
          {
            id: 'b',
            label: {
              en: 'Your opponent MUST save the King first!',
              ja: '{相手|あいて}はまずキングを{助|たす}けないといけないから！',
            },
            isCorrect: true,
            feedback: {
              en: 'Spot on! Saving the King comes first, so the other piece is stuck!',
              ja: 'だいせいかい！キングを{先|さき}に{逃|に}がすから、もう1つのコマがとれちゃうよ！',
            },
          },
          {
            id: 'c',
            label: {
              en: 'Because you get to move twice in a row',
              ja: '2{回|かい}{連続|れんぞく}で{動|うご}かせるから',
            },
            isCorrect: false,
            feedback: {
              en: 'Turns still alternate, but Black must deal with the check first!',
              ja: 'ばんは1{回|かい}ずつだけど、{相手|あいて}はチェックを{防|ふせ}ぐしかないんだよ。',
            },
          },
        ],
      },
      {
        id: 'l1-01-q3',
        question: {
          en: 'Before you play a Fork, what should you ALWAYS check?',
          ja: 'フォークをする{前|まえ}に、かならずたしかめることは？',
        },
        options: [
          {
            id: 'a',
            label: {
              en: 'What color the corner square is',
              ja: 'かどのマスの{色|いろ}がなにか',
            },
            isCorrect: false,
            feedback: {
              en: 'Safety first! Make sure the enemy cannot just grab your forking piece.',
              ja: '{安全|あんぜん}チェックがいちばん{大事|だいじ}だよ！',
            },
          },
          {
            id: 'b',
            label: {
              en: 'How many pawns are left on the board',
              ja: 'ポーンがなん{個|こ}{残|のこ}っているか',
            },
            isCorrect: false,
            feedback: {
              en: 'Counting pawns helps later, but first check if your forking square is safe!',
              ja: 'まずフォークするマスが{安全|あんぜん}かどうかを{見|み}てね！',
            },
          },
          {
            id: 'c',
            label: {
              en: 'Can the enemy capture my forking piece?',
              ja: '{相手|あいて}にフォークするコマをとられないか？',
            },
            isCorrect: true,
            feedback: {
              en: 'Smart thinking, Louis! Always check if the square is safe first.',
              ja: 'すごいね、{琉偉|ルイ}！とられないかチェックしてからフォークしよう！',
            },
          },
        ],
      },
    ],
  },

  // =========================================================================
  // LEVEL 1 — LESSON 02: THE PIN
  // =========================================================================
  {
    id: 'l1-02-pin',
    level: 1,
    number: 2,
    pieceIcon: 'b',
    title: {
      en: 'The Pin — Freeze Ray!',
      ja: 'ピン・くぎづけ',
    },
    shortSubtitle: {
      en: 'Freeze a piece in front of a bigger one!',
      ja: '{大事|だいじ}なコマの{前|まえ}のコマをかためよう！',
    },
    conceptSummary: {
      en: 'Bishops, Rooks, and Queens can shoot a Pin (Freeze Ray) straight through an enemy piece to hit the King or Queen hiding behind it!',
      ja: 'ビショップ・ルーク・クイーンは、{前|まえ}のコマを{通|とお}してうしろのキングやクイーンに「くぎづけビーム」をうてるよ！',
    },
    demo: {
      title: { en: 'Bishop Absolute Pin', ja: 'ビショップのぜったいピン' },
      intro: {
        en: 'Watch the Bishop slide to A4 — it freezes the Rook on D7 right in front of the King on E8!',
        ja: 'ビショップがA4にすべって、E8のキングの{前|まえ}にいるD7のルークをこおらせるよ！',
      },
      fen: '4k3/3r4/8/8/8/1B6/8/6K1 w - - 0 1',
      from: 'b3',
      to: 'a4',
      afterCaption: {
        en: 'Frozen! The Rook cannot legally move off the diagonal because it would leave the King in check!',
        ja: 'くぎづけ！D7のルークが{動|うご}くとE8のキングがチェックになるから、{動|うご}けないよ！',
      },
      overlay: {
        arrows: [{ from: 'a4', to: 'e8', tone: 'pin', dashed: true }],
        squares: [
          { square: 'a4', tone: 'gold', badge: '!' },
          { square: 'd7', tone: 'pin', badge: '❄' },
          { square: 'e8', tone: 'danger' },
        ],
      },
    },
    puzzles: [
      {
        id: 'l1-02-p1',
        title: { en: 'Rook Freeze Ray (Absolute)', ja: 'ルークのフリーズレイ' },
        prompt: {
          en: 'Line up your Rook to freeze the Knight on E5 right in front of the King!',
          ja: 'ルークをE{列|れつ}に{移動|いどう}させて、キングの{前|まえ}のナイトをかためよう！',
        },
        hint: {
          en: 'Slide your Rook right to E1 to line up E5 and E8!',
          ja: 'A1のルークをE1にすすめると、E5とE8にまっすぐならぶよ！',
        },
        fen: '4k3/8/8/4n3/8/8/8/R5K1 w - - 0 1',
        solutionFrom: 'a1',
        solutionTo: 'e1',
        trapHints: [],
        wrongMoveNudge: {
          en: 'Line your Rook up with the E-file so it shoots through E5 to E8!',
          ja: 'E5のナイトとE8のキングがならんでいるE{列|れつ}にルークを{置|お}こう！',
        },
        successExplanation: {
          en: 'Freeze Ray! The Knight on E5 is pinned tightly to the King on E8!',
          ja: 'くぎづけ{成功|せいこう}！E5のナイトはE8のキングを{守|まも}るため{動|うご}けないよ！',
        },
        overlay: {
          arrows: [{ from: 'e1', to: 'e8', tone: 'pin', dashed: true }],
          squares: [
            { square: 'e1', tone: 'gold', badge: '!' },
            { square: 'e5', tone: 'pin', badge: '❄' },
            { square: 'e8', tone: 'danger' },
          ],
        },
      },
      {
        id: 'l1-02-p2',
        title: { en: 'Bishop Freeze Ray (Absolute)', ja: 'ビショップのフリーズレイ' },
        prompt: {
          en: 'Find the diagonal that pins the Rook on C7 to the King on B8!',
          ja: 'ななめの{道|みち}をさがして、C7のルークをB8のキングにくぎづけしよう！',
        },
        hint: {
          en: 'Slide your Bishop to F4 — straight down the diagonal to C7 and B8!',
          ja: 'ビショップをF4にすべらせよう！C7とB8にななめでつながっているよ！',
        },
        fen: '1k6/2r5/8/8/8/8/8/2B3K1 w - - 0 1',
        solutionFrom: 'c1',
        solutionTo: 'f4',
        trapHints: [],
        wrongMoveNudge: {
          en: 'Follow the diagonal from B8 through C7 to find your Bishop’s target square!',
          ja: 'B8からC7を{通|とお}るななめの{線|せん}をさがしてビショップを{置|お}こう！',
        },
        successExplanation: {
          en: 'Locked solid! The Black Rook on C7 cannot escape because the King sits behind it on B8!',
          ja: 'ナイスピン！C7のルークはうしろのB8のキングがあるから{逃|に}げられないよ！',
        },
        overlay: {
          arrows: [{ from: 'f4', to: 'b8', tone: 'pin', dashed: true }],
          squares: [
            { square: 'f4', tone: 'gold', badge: '!' },
            { square: 'c7', tone: 'pin', badge: '❄' },
            { square: 'b8', tone: 'danger' },
          ],
        },
      },
      {
        id: 'l1-02-p3',
        title: { en: 'Queen-Hunter Pin (Relative)', ja: 'クイーンねらいのピン' },
        prompt: {
          en: 'Pin the Black Rook on F5 to the powerful Queen hiding on H7!',
          ja: 'F5のルークを、うしろのH7のクイーンにくぎづけしよう！',
        },
        hint: {
          en: 'Move your Bishop to C2 to shoot a diagonal laser through F5 to H7!',
          ja: 'ビショップをC2へ{動|うご}かすと、F5を{通|とお}ってH7のクイーンをねらえるよ！',
        },
        fen: '6k1/7q/8/5r2/B7/8/8/6K1 w - - 0 1',
        solutionFrom: 'a4',
        solutionTo: 'c2',
        trapHints: [],
        wrongMoveNudge: {
          en: 'Look for the light-squared diagonal that connects F5 and H7!',
          ja: 'F5のルークとH7のクイーンがつながるななめのマスをさがそう！',
        },
        successExplanation: {
          en: 'Relative Pin! If the Rook runs away from F5, your Bishop captures the Queen on H7!',
          ja: 'やったね！F5のルークが{逃|に}げたら、H7のクイーンがとれちゃうよ！',
        },
        overlay: {
          arrows: [{ from: 'c2', to: 'h7', tone: 'pin', dashed: true }],
          squares: [
            { square: 'c2', tone: 'gold', badge: '!' },
            { square: 'f5', tone: 'pin', badge: '❄' },
            { square: 'h7', tone: 'fork' },
          ],
        },
      },
    ],
    quiz: [
      {
        id: 'l1-02-q1',
        question: {
          en: 'Which pieces can shoot a Pin (Freeze Ray)?',
          ja: 'ピン（フリーズレイ）をうてるコマはどれ？',
        },
        options: [
          {
            id: 'a',
            label: { en: 'Knight and Pawn', ja: 'ナイトとポーン' },
            isCorrect: false,
            feedback: {
              en: 'They are short-range or jump, so they cannot shoot long rays!',
              ja: 'ナイトやポーンは{長|なが}いビームがうてないよ。',
            },
          },
          {
            id: 'b',
            label: { en: 'Bishop, Rook, and Queen', ja: 'ビショップ・ルーク・クイーン' },
            isCorrect: true,
            feedback: {
              en: 'Correct! Only long-range sliding pieces can pin!',
              ja: 'せいかい！まっすぐやななめにすべるコマがピンできるよ！',
            },
          },
          {
            id: 'c',
            label: { en: 'Only the King', ja: 'キングだけ' },
            isCorrect: false,
            feedback: {
              en: 'The King only steps 1 square — sliders shoot Pins!',
              ja: 'キングは1マスだけだよ。{長|なが}い{道|みち}をすべるコマだよ！',
            },
          },
        ],
      },
      {
        id: 'l1-02-q2',
        question: {
          en: "Why can't a piece pinned to the King move away?",
          ja: 'キングにピンされたコマはなぜ{動|うご}けないの？',
        },
        options: [
          {
            id: 'a',
            label: {
              en: 'Moving it leaves the King in check (illegal!)',
              ja: '{動|うご}くとキングがチェックになるから（ルール{違反|いはん}！）',
            },
            isCorrect: true,
            feedback: {
              en: 'Right! You are never allowed to expose your own King to check!',
              ja: 'ぴんぽーん！じぶんのキングをチェックにさらすことはできないよ！',
            },
          },
          {
            id: 'b',
            label: {
              en: 'Because pinned pieces fall asleep for 3 turns',
              ja: 'ピンされると3ターンねむるから',
            },
            isCorrect: false,
            feedback: {
              en: 'Haha! It is actually because leaving your King in check is illegal!',
              ja: 'おもしろいけど、キングがチェックになるのがダメだからだよ！',
            },
          },
          {
            id: 'c',
            label: {
              en: 'Because it is worth zero points',
              ja: '{点数|てんすう}が0{点|てん}になるから',
            },
            isCorrect: false,
            feedback: {
              en: 'It keeps its points, it just cannot expose the King!',
              ja: '{点数|てんすう}はおなじ。キングを{守|まも}るために{動|うご}けないんだ！',
            },
          },
        ],
      },
      {
        id: 'l1-02-q3',
        question: {
          en: 'If a Rook is pinned to the Queen, what happens if the Rook runs away?',
          ja: 'クイーンにピンされたルークが{逃|に}げたらどうなる？',
        },
        options: [
          {
            id: 'a',
            label: { en: 'Nothing happens', ja: 'なにもおこらない' },
            isCorrect: false,
            feedback: {
              en: 'Oh, something huge happens — the Queen behind it is left open!',
              ja: 'うしろのクイーンがガラあきになっちゃうよ！',
            },
          },
          {
            id: 'b',
            label: {
              en: 'You get to capture the enemy Queen!',
              ja: '{相手|あいて}のクイーンをゲットできる！',
            },
            isCorrect: true,
            feedback: {
              en: 'Boom! Capturing the Queen wins big material!',
              ja: '大{成功|せいこう}！うしろのクイーンをばっちり{取|と}れるよ！',
            },
          },
          {
            id: 'c',
            label: { en: 'The game ends in a draw', ja: 'ひきわけになる' },
            isCorrect: false,
            feedback: {
              en: 'No draw — you happily capture the Queen!',
              ja: 'ひきわけじゃないよ。クイーンを{取|と}って{大|だい}チャンス！',
            },
          },
        ],
      },
    ],
  },

  // =========================================================================
  // LEVEL 1 — LESSON 03: THE SKEWER
  // =========================================================================
  {
    id: 'l1-03-skewer',
    level: 1,
    number: 3,
    pieceIcon: 'r',
    title: {
      en: 'The Skewer — Shish Kebab!',
      ja: 'スキュアー・くしざし',
    },
    shortSubtitle: {
      en: 'Chase the BIG piece to win the one behind!',
      ja: '{大|おお}きいコマをどかして、うしろのコマをとろう！',
    },
    conceptSummary: {
      en: 'A Skewer is like a reverse Pin! The BIG important piece (King or Queen) stands in FRONT — when it moves out of the way, you grab the piece hiding behind it!',
      ja: 'スキュアーはピンのぎゃく！{大事|だいじ}なコマ（キングやクイーン）が{前|まえ}にいて、{逃|に}げたらうしろのコマがとれるよ！',
    },
    demo: {
      title: { en: 'Rook Skewer', ja: 'ルークのくしざし' },
      intro: {
        en: 'Watch the Rook zoom to E1 — it checks the King in front on E5, exposing the Rook behind on E8!',
        ja: 'ルークがE1にいくと、{前|まえ}のE5のキングをチェックして、うしろのE8のルークをねらうよ！',
      },
      fen: '4r3/8/8/4k3/8/8/8/R5K1 w - - 0 1',
      from: 'a1',
      to: 'e1',
      afterCaption: {
        en: 'Shish Kebab! The King must step off the E-file, and then your Rook zooms up to capture E8!',
        ja: 'くしざし！キングが{横|よこ}に{逃|に}げたら、E8のルークをゲットできるよ！',
      },
      overlay: {
        arrows: [{ from: 'e1', to: 'e8', tone: 'skewer', dashed: true }],
        squares: [
          { square: 'e1', tone: 'gold', badge: '!' },
          { square: 'e5', tone: 'danger', badge: '+' },
          { square: 'e8', tone: 'skewer' },
        ],
      },
    },
    puzzles: [
      {
        id: 'l1-03-p1',
        title: { en: 'Back-Rank Rook Skewer', ja: 'バックランクのくしざし' },
        prompt: {
          en: 'Send your Rook to row 8 to skewer the King and Queen!',
          ja: 'ルークを8だんめに{進|すす}めて、キングとクイーンをくしざしにしよう！',
        },
        hint: {
          en: 'Slide your Rook straight up to A8!',
          ja: 'A1のルークをまっすぐA8にすべらせよう！',
        },
        fen: '3k3q/8/8/8/8/8/8/R5K1 w - - 0 1',
        solutionFrom: 'a1',
        solutionTo: 'a8',
        trapHints: [],
        wrongMoveNudge: {
          en: 'Look at row 8 — the Black King and Queen are lined up for a Rook skewer!',
          ja: '8だんめを{見|み}てみて！キングとクイーンがよこにまっすぐならんでいるよ！',
        },
        successExplanation: {
          en: 'Huge Skewer! The King must move away, and Louis captures the Black Queen on H8!',
          ja: 'すごい！キングが{逃|に}げたら、H8のクイーンをとれるよ！',
        },
        overlay: {
          arrows: [{ from: 'a8', to: 'h8', tone: 'skewer', dashed: true }],
          squares: [
            { square: 'a8', tone: 'gold', badge: '!' },
            { square: 'd8', tone: 'danger', badge: '+' },
            { square: 'h8', tone: 'skewer' },
          ],
        },
      },
      {
        id: 'l1-03-p2',
        title: { en: 'Diagonal Bishop Skewer', ja: 'ななめビショップのくしざし' },
        prompt: {
          en: 'Move your Bishop to line up the King on D4 and Rook on G7!',
          ja: 'ビショップを{動|うご}かして、D4のキングとG7のルークをくしざしにしよう！',
        },
        hint: {
          en: 'Drop back one diagonal step to B2!',
          ja: 'C1から1マスななめのB2へ{移動|いどう}してみよう！',
        },
        fen: '8/6r1/8/8/3k4/8/8/2B4K w - - 0 1',
        solutionFrom: 'c1',
        solutionTo: 'b2',
        trapHints: [],
        wrongMoveNudge: {
          en: 'Find the corner square that lines up D4 and G7 along one diagonal!',
          ja: 'D4のキングとG7のルークを1{本|ぽん}のななめでつなぐマスをさがそう！',
        },
        successExplanation: {
          en: 'Diagonal Skewer! Check on D4 forces the King aside, winning the Rook on G7!',
          ja: 'ナイスくしざし！D4のキングが{逃|に}げると、うしろのG7ルークがとれるよ！',
        },
        overlay: {
          arrows: [{ from: 'b2', to: 'g7', tone: 'skewer', dashed: true }],
          squares: [
            { square: 'b2', tone: 'gold', badge: '!' },
            { square: 'd4', tone: 'danger', badge: '+' },
            { square: 'g7', tone: 'skewer' },
          ],
        },
      },
      {
        id: 'l1-03-p3',
        title: { en: 'Teamwork Queen Skewer (Protected)', ja: 'ポーンと{協力|きょうりょく}！クイーンくしざし' },
        prompt: {
          en: 'Move your Bishop to a square PROTECTED by your Pawn to skewer the Queen and Rook!',
          ja: 'ポーンに{守|まも}られたマスへビショップを{動|うご}かして、クイーンとルークをくしざしにしよう！',
        },
        hint: {
          en: 'Slide to C3 — your Pawn on B2 protects your Bishop!',
          ja: 'C3へすべろう！B2のポーンがビショップをしっかり{守|まも}ってくれるよ！',
        },
        fen: 'k7/6r1/8/4q3/8/8/1P6/4B2K w - - 0 1',
        solutionFrom: 'e1',
        solutionTo: 'c3',
        trapHints: [],
        wrongMoveNudge: {
          en: 'Check which square your B2 Pawn defends AND hits both E5 and G7!',
          ja: 'B2のポーンが{守|まも}っていて、E5とG7に{届|とど}くマスをさがそう！',
        },
        successExplanation: {
          en: 'Great teamwork! Because Pawn B2 guards C3, the Queen must move and you win the Rook on G7!',
          ja: 'ナイスチームワーク！B2のポーンが{守|まも}っているから、クイーンは{逃|に}げるしかなくルークがとれるよ！',
        },
        overlay: {
          arrows: [
            { from: 'c3', to: 'g7', tone: 'skewer', dashed: true },
            { from: 'b2', to: 'c3', tone: 'snack' },
          ],
          squares: [
            { square: 'c3', tone: 'gold', badge: '!' },
            { square: 'b2', tone: 'snack', badge: '🛡' },
            { square: 'e5', tone: 'fork' },
            { square: 'g7', tone: 'skewer' },
          ],
        },
      },
    ],
    quiz: [
      {
        id: 'l1-03-q1',
        question: {
          en: 'In a Skewer, which piece stands in FRONT?',
          ja: 'スキュアー（くしざし）では、どちらのコマが{前|まえ}にいる？',
        },
        options: [
          {
            id: 'a',
            label: {
              en: 'The BIG important piece (King or Queen)',
              ja: '{大|おお}きくて{大事|だいじ}なコマ（キングやクイーン）',
            },
            isCorrect: true,
            feedback: {
              en: 'Exactly! The big piece moves out of danger, leaving the one behind!',
              ja: 'せいかい！{大事|だいじ}なコマが{逃|に}げたあとに、うしろのコマがとれるよ！',
            },
          },
          {
            id: 'b',
            label: { en: 'A tiny Pawn', ja: 'ちいさなポーン' },
            isCorrect: false,
            feedback: {
              en: 'If a small piece is in front of a big piece, that is a Pin!',
              ja: 'ちいさなコマが{前|まえ}なら「ピン」だね。スキュアーは{大|おお}きいコマが{前|まえ}だよ！',
            },
          },
          {
            id: 'c',
            label: { en: 'No piece at all', ja: 'なにもない' },
            isCorrect: false,
            feedback: {
              en: 'You need two pieces lined up — with the bigger one in front!',
              ja: '2つのコマがならんでいて、{大|おお}きいほうが{前|まえ}にいるよ！',
            },
          },
        ],
      },
      {
        id: 'l1-03-q2',
        question: {
          en: 'If the KING is in front of a Rook, what is that?',
          ja: 'ルークの{前|まえ}にキングがならんでいたら、それはなに？',
        },
        options: [
          {
            id: 'a',
            label: { en: 'A Pin', ja: 'ピン' },
            isCorrect: false,
            feedback: {
              en: 'Close! A Pin has the King in the back. King in front is a Skewer!',
              ja: 'おしい！キングがうしろならピン、{前|まえ}ならスキュアーだよ！',
            },
          },
          {
            id: 'b',
            label: { en: 'A Skewer!', ja: 'スキュアー！' },
            isCorrect: true,
            feedback: {
              en: 'Yes! The King has to step aside, leaving the Rook behind!',
              ja: 'せいかい！キングが{逃|に}げて、うしろのルークをとれるよ！',
            },
          },
          {
            id: 'c',
            label: { en: 'Castling', ja: 'キャスリング' },
            isCorrect: false,
            feedback: {
              en: 'Castling moves your own King and Rook together. This is a Skewer!',
              ja: 'キャスリングはじぶんのコマの{技|わざ}。これはスキュアーだよ！',
            },
          },
        ],
      },
      {
        id: 'l1-03-q3',
        question: {
          en: "In Puzzle 3, why couldn't the Black Queen safely capture our Bishop on c3?",
          ja: 'パズル3で、{黒|くろ}のクイーンがC3のビショップをとれないのはなぜ？',
        },
        options: [
          {
            id: 'a',
            label: {
              en: 'Queens cannot move diagonally',
              ja: 'クイーンはななめに{動|うご}けないから',
            },
            isCorrect: false,
            feedback: {
              en: 'Queens move diagonally too! The reason is a helpful teammate!',
              ja: 'クイーンはななめにも{動|うご}けるよ。{味方|みかた}のポーンを{見|み}てみて！',
            },
          },
          {
            id: 'b',
            label: {
              en: 'Our Pawn on b2 protects the Bishop!',
              ja: 'B2のポーンがビショップを{守|まも}っているから！',
            },
            isCorrect: true,
            feedback: {
              en: 'Awesome! Teamwork makes tactics unstoppable!',
              ja: 'だいせいかい！B2のポーンが{守|まも}ってくれていたからあんぜんだよ！',
            },
          },
          {
            id: 'c',
            label: {
              en: 'Bishops are invisible on dark squares',
              ja: 'くらいマスのビショップは見えないから',
            },
            isCorrect: false,
            feedback: {
              en: 'Not invisible — guarded by our brave Pawn on B2!',
              ja: 'B2のポーンがしっかり{守|まも}ってくれているからだよ！',
            },
          },
        ],
      },
    ],
  },

  // =========================================================================
  // LEVEL 1 — LESSON 04: DISCOVERED ATTACKS
  // =========================================================================
  {
    id: 'l1-04-discovered',
    level: 1,
    number: 4,
    pieceIcon: 'b',
    title: {
      en: 'Discovered Attacks — Peek-a-Boo Surprise!',
      ja: 'ディスカバード・アタック',
    },
    shortSubtitle: {
      en: 'Step aside to reveal a surprise laser!',
      ja: '{前|まえ}のコマをどかして、びっくりこうげき！',
    },
    conceptSummary: {
      en: 'Hide a Rook, Bishop, or Queen behind another piece. When the front piece moves away, peek-a-boo — the back piece attacks too!',
      ja: '{前|まえ}のコマが{横|よこ}にどくと、うしろにかくれていたルーク・ビショップ・クイーンが「いないいないばあっ！」とこうげきするよ！',
    },
    demo: {
      title: { en: 'Bishop + Rook Discovered Check', ja: 'ビショップ＋ルークのびっくりチェック' },
      intro: {
        en: 'Watch the Bishop step to C6 — it reveals the Rook checking E8 while attacking the Queen on A8!',
        ja: 'ビショップがC6にどくと、うしろのルークがE8をチェック！しかもA8のクイーンもねらうよ！',
      },
      fen: 'q3k3/8/8/8/4B3/8/8/4R1K1 w - - 0 1',
      from: 'e4',
      to: 'c6',
      afterCaption: {
        en: 'Peek-a-Boo! Two attacks at once: Rook checks the King on E8, Bishop threatens the Queen on A8!',
        ja: 'いないいないばあっ！ルークがキングにチェックして、ビショップがクイーンをねらうよ！',
      },
      overlay: {
        arrows: [
          { from: 'e1', to: 'e8', tone: 'discovered', dashed: true },
          { from: 'c6', to: 'a8', tone: 'fork' },
        ],
        squares: [
          { square: 'c6', tone: 'gold', badge: '!' },
          { square: 'e8', tone: 'discovered', badge: '+' },
          { square: 'a8', tone: 'fork' },
        ],
      },
    },
    puzzles: [
      {
        id: 'l1-04-p1',
        title: { en: 'Bishop + Rook Peek-a-Boo', ja: 'ビショップとルークのびっくり{攻撃|こうげき}' },
        prompt: {
          en: 'Move your Bishop out of the E-file so your Rook gives CHECK while your Bishop hits A8!',
          ja: 'ビショップをどかして、ルークでチェックしながらA8のルークをねらおう！',
        },
        hint: {
          en: 'Step your Bishop to F3 — opening the E-file AND aiming diagonally at A8!',
          ja: 'F3にすべらせてみよう！ルークの{道|みち}がひらいて、A8にもななめでとどくよ！',
        },
        fen: 'r3k3/8/8/8/8/8/4B3/4R1K1 w - - 0 1',
        solutionFrom: 'e2',
        solutionTo: 'f3',
        trapHints: [],
        wrongMoveNudge: {
          en: 'Move your Bishop off the E-file onto a diagonal that targets the Rook on A8!',
          ja: 'E{列|れつ}をあけて、A8のルークにななめでとどくマスにビショップを{置|お}こう！',
        },
        successExplanation: {
          en: 'Surprise! Rook E1 checks the King on E8 while Bishop F3 wins the Rook on A8!',
          ja: 'やったね！E1のルークがチェックして、F3のビショップがA8のルークをねらえるよ！',
        },
        overlay: {
          arrows: [
            { from: 'e1', to: 'e8', tone: 'discovered', dashed: true },
            { from: 'f3', to: 'a8', tone: 'fork' },
          ],
          squares: [
            { square: 'f3', tone: 'gold', badge: '!' },
            { square: 'e8', tone: 'discovered', badge: '+' },
            { square: 'a8', tone: 'fork' },
          ],
        },
      },
      {
        id: 'l1-04-p2',
        title: { en: 'Knight + Rook Peek-a-Boo', ja: 'ナイトとルークのびっくり{攻撃|こうげき}' },
        prompt: {
          en: 'Jump your Knight safely aside to unleash Rook check AND attack the Rook on G8!',
          ja: 'ナイトを{安全|あんぜん}にジャンプさせて、ルークのチェックとG8のルークねらいをしよう！',
        },
        hint: {
          en: 'Hop your Knight to F6 — safe from the King and attacking G8!',
          ja: 'F6にジャンプしよう！キングにとられず、G8のルークをねらえるよ！',
        },
        fen: '6r1/3k4/8/3N4/8/8/8/3R3K w - - 0 1',
        solutionFrom: 'd5',
        solutionTo: 'f6',
        trapHints: [
          {
            from: 'd5',
            to: 'e7',
            message: {
              en: 'Oops, trap! On E7 the Black King on D7 can step right over and capture your Knight!',
              ja: 'あぶないわな！E7だとD7のキングにナイトをとられてしまうよ！',
            },
          },
        ],
        wrongMoveNudge: {
          en: 'Jump off the D-file to a SAFE square where your Knight attacks the Rook on G8!',
          ja: 'D{列|れつ}をあけて、G8のルークをねらえる{安全|あんぜん}なマスにジャンプしよう！',
        },
        successExplanation: {
          en: 'Awesome Peek-a-Boo! Rook D1 checks D7, while Knight F6 safely attacks G8!',
          ja: 'すごいね！D1のルークがチェックして、F6のナイトが{安全|あんぜん}にG8をねらえるよ！',
        },
        overlay: {
          arrows: [
            { from: 'd1', to: 'd7', tone: 'discovered', dashed: true },
            { from: 'f6', to: 'g8', tone: 'fork' },
          ],
          squares: [
            { square: 'f6', tone: 'gold', badge: '!' },
            { square: 'd7', tone: 'discovered', badge: '+' },
            { square: 'g8', tone: 'fork' },
          ],
        },
      },
      {
        id: 'l1-04-p3',
        title: { en: 'Ultimate Double Check + Fork', ja: 'さいきょう！ダブルチェック＆フォーク' },
        prompt: {
          en: 'Unleash a DOUBLE CHECK that ALSO forks the Rook on A8!',
          ja: 'ダブルチェックをだしながら、A8のルークもフォークしよう！',
        },
        hint: {
          en: 'Jump to C7 — both Rook E1 AND Knight C7 check the King, and A8 is forked!',
          ja: 'C7にジャンプ！E1のルークとC7のナイトのダブルチェック、しかもA8もねらえるよ！',
        },
        fen: 'r3k3/8/4N3/8/8/8/8/4R1K1 w - - 0 1',
        solutionFrom: 'e6',
        solutionTo: 'c7',
        trapHints: [
          {
            from: 'e6',
            to: 'g7',
            message: {
              en: 'So close! G7 is a cool Double Check too, but C7 ALSO forks the Rook on A8!',
              ja: 'おしい！G7もダブルチェックだけど、C7ならA8のルークも{同時|どうじ}にねらえるよ！',
            },
          },
        ],
        wrongMoveNudge: {
          en: 'Find the Knight jump that checks E8, reveals Rook E1, AND attacks A8!',
          ja: 'ダブルチェックになりながら、A8のルークもフォークできるマスをさがそう！',
        },
        successExplanation: {
          en: 'ULTIMATE COMBO! Double Check forces the Black King to move — and you win the Rook on A8!',
          ja: 'さいきょうコンボ！ダブルチェックだからキングは{動|うご}くしかなく、A8のルークがとれるよ！',
        },
        overlay: {
          arrows: [
            { from: 'e1', to: 'e8', tone: 'discovered', dashed: true },
            { from: 'c7', to: 'e8', tone: 'fork' },
            { from: 'c7', to: 'a8', tone: 'fork' },
          ],
          squares: [
            { square: 'c7', tone: 'gold', badge: '!' },
            { square: 'e8', tone: 'discovered', badge: '++' },
            { square: 'a8', tone: 'fork' },
          ],
        },
      },
    ],
    quiz: [
      {
        id: 'l1-04-q1',
        question: {
          en: 'What happens in a Discovered Attack?',
          ja: 'ディスカバード・アタックではなにがおきる？',
        },
        options: [
          {
            id: 'a',
            label: {
              en: 'One piece moves aside so the piece behind attacks!',
              ja: '1つのコマがどいて、うしろのコマがこうげきする！',
            },
            isCorrect: true,
            feedback: {
              en: 'Yes! Like opening a door to unleash a laser beam!',
              ja: 'せいかい！ドアをあけてうしろのレーザーをだすみたいだね！',
            },
          },
          {
            id: 'b',
            label: {
              en: 'A pawn jumps sideways over a Rook',
              ja: 'ポーンがルークをよこにとびこす',
            },
            isCorrect: false,
            feedback: {
              en: 'Pawns never jump! Discovered Attack reveals a hidden slider behind.',
              ja: 'ポーンはとべないよ。うしろにかくれていたコマがこうげきする{技|わざ}だよ！',
            },
          },
          {
            id: 'c',
            label: {
              en: 'Both Kings swap squares',
              ja: 'りょうほうのキングがいれかわる',
            },
            isCorrect: false,
            feedback: {
              en: 'Kings never swap — one piece steps aside so the back piece attacks!',
              ja: 'キングはいれかわらないよ。{前|まえ}のコマがどいてびっくりこうげきするよ！',
            },
          },
        ],
      },
      {
        id: 'l1-04-q2',
        question: {
          en: 'What is the ONLY way to escape a DOUBLE CHECK?',
          ja: 'ダブルチェックから{逃|に}げるただ1つの{方法|ほうほう}は？',
        },
        options: [
          {
            id: 'a',
            label: { en: 'Capture one of the attackers', ja: 'こうげきしている1つをとる' },
            isCorrect: false,
            feedback: {
              en: 'Not enough — the second attacker still checks the King!',
              ja: 'それだと、もう1つのコマがまだチェックしているよ！',
            },
          },
          {
            id: 'b',
            label: { en: 'Move the King!', ja: 'キングを{逃|に}がす！' },
            isCorrect: true,
            feedback: {
              en: 'Genius! You cannot capture or block two checks at once — the King MUST move!',
              ja: '大せいかい！2つどうじはとめられないから、キングが{動|うご}くしかないんだ！',
            },
          },
          {
            id: 'c',
            label: { en: 'Block with a pawn', ja: 'ポーンでブロックする' },
            isCorrect: false,
            feedback: {
              en: 'You cannot block two directions at once — only moving the King works!',
              ja: '2{方向|ほうこう}いっぺんにはふせげないよ。キングを{動|うご}かすしかないよ！',
            },
          },
        ],
      },
      {
        id: 'l1-04-q3',
        question: {
          en: 'Which pieces can hide in the BACK to unleash a Discovered Attack?',
          ja: 'うしろにかくれてびっくりこうげきできるコマは？',
        },
        options: [
          {
            id: 'a',
            label: { en: 'Bishop, Rook, or Queen', ja: 'ビショップ・ルーク・クイーン' },
            isCorrect: true,
            feedback: {
              en: 'Yes! Long-range sliding pieces shoot straight through the opened line!',
              ja: 'せいかい！まっすぐやななめにすべるコマがうしろでまちかまえるよ！',
            },
          },
          {
            id: 'b',
            label: { en: 'Knight and King', ja: 'ナイトとキング' },
            isCorrect: false,
            feedback: {
              en: 'Short-range pieces do not shoot long lines — use Bishop, Rook, or Queen!',
              ja: 'ナイトやキングはうしろからのビームがうてないよ。',
            },
          },
          {
            id: 'c',
            label: { en: 'Only Pawns', ja: 'ポーンだけ' },
            isCorrect: false,
            feedback: {
              en: 'Pawns can move ASIDE to reveal an attack, while sliders hide in the back!',
              ja: 'ポーンは{前|まえ}からどくやく！うしろはビショップ・ルーク・クイーンだよ！',
            },
          },
        ],
      },
    ],
  },

  // =========================================================================
  // LEVEL 1 — LESSON 05: HANGING PIECES & SMART TRADES
  // =========================================================================
  {
    id: 'l1-05-hanging',
    level: 1,
    number: 5,
    pieceIcon: 'q',
    title: {
      en: 'Hanging Pieces & Smart Trades',
      ja: 'タダ{取|ど}りと{交換|こうかん}',
    },
    shortSubtitle: {
      en: 'Spot free snacks & avoid guarded traps!',
      ja: 'タダ{取|ど}りのチャンスをさがして、わなをよけよう！',
    },
    conceptSummary: {
      en: 'Before grabbing a piece, check if a defender protects it! Grab undefended "Free Snacks" (+3, +5) and trade cheaper pieces for bigger ones!',
      ja: '{相手|あいて}のコマをとる{前|まえ}に、{守|まも}りがあるかチェック！{守|まも}りのない「フリースナック」をとったり、おトクな{交換|こうかん}をしよう！',
    },
    demo: {
      title: { en: 'Free Snack vs. Guarded Trap', ja: 'フリースナック vs わな' },
      intro: {
        en: 'The Rook on D6 is guarded by the Pawn on E7 — trap! Watch the Queen grab the FREE Knight on B3 instead!',
        ja: 'D6のルークはE7のポーンが{守|まも}っているよ！だからクイーンはタダ{取|ど}りできるB3のナイトをとるよ！',
      },
      fen: '6k1/4p3/3r4/8/8/1n6/8/3Q2K1 w - - 0 1',
      from: 'd1',
      to: 'b3',
      afterCaption: {
        en: '+3 Free Knight! Always check for defenders before grabbing the biggest-looking piece!',
        ja: '+3のフリーナイト！{大|おお}きなコマのまえに、{守|まも}るコマがいないかチェックしよう！',
      },
      overlay: {
        arrows: [
          { from: 'd1', to: 'b3', tone: 'snack' },
          { from: 'e7', to: 'd6', tone: 'danger', dashed: true },
        ],
        squares: [
          { square: 'b3', tone: 'snack', badge: '+3' },
          { square: 'd6', tone: 'danger', badge: '×' },
        ],
      },
    },
    puzzles: [
      {
        id: 'l1-05-p1',
        title: { en: 'Spot the Free Snack', ja: 'フリースナックをみつけろ！' },
        prompt: {
          en: 'One Black piece is undefended and one is a trap. Grab the FREE snack!',
          ja: '1つは{守|まも}りのないタダ{取|ど}り、もう1つはわなだよ。あんぜんなほうをとろう！',
        },
        hint: {
          en: 'Check C7 guarding D6! Slide left to grab the undefended Knight on A1!',
          ja: 'C7のポーンがD6を{守|まも}っているよ！左のA1のナイトは{守|まも}られていないよ！',
        },
        fen: '6k1/2p5/3b4/8/8/8/8/n2R2K1 w - - 0 1',
        solutionFrom: 'd1',
        solutionTo: 'a1',
        trapHints: [
          {
            from: 'd1',
            to: 'd6',
            message: {
              en: 'Trap alert! The Bishop on D6 is defended by the Pawn on C7 — you would lose your Rook!',
              ja: 'わなにきをつけて！D6のビショップはC7のポーンが{守|まも}っているから、ルークをとられちゃうよ！',
            },
          },
        ],
        wrongMoveNudge: {
          en: 'Look for the enemy piece nobody is defending — check the corner on A1!',
          ja: 'だれにも{守|まも}られていない{敵|てき}のコマをさがそう！A1を{見|み}てみて！',
        },
        successExplanation: {
          en: 'Yum! +3 Free Knight! Taking A1 safely wins a piece while avoiding the C7 pawn trap!',
          ja: 'やったね！+3のタダ{取|ど}り！わなをよけてA1のナイトをゲットしたよ！',
        },
        overlay: {
          arrows: [
            { from: 'd1', to: 'a1', tone: 'snack' },
            { from: 'c7', to: 'd6', tone: 'danger', dashed: true },
          ],
          squares: [
            { square: 'a1', tone: 'snack', badge: '+3' },
            { square: 'd6', tone: 'danger', badge: '×' },
          ],
        },
      },
      {
        id: 'l1-05-p2',
        title: { en: 'Smart Trade (+2!)', ja: 'おトクな{交換|こうかん}（+2！）' },
        prompt: {
          en: 'Trade your Knight (3) for a bigger enemy piece (+2 profit!) and skip the pawn trap!',
          ja: 'ナイト（3）で{大|おお}きいコマをとって、+2ポイントおトクに{交換|こうかん}しよう！',
        },
        hint: {
          en: 'The Pawn on C6 is guarded by B7! Jump to capture the Rook on E6 instead!',
          ja: 'C6のポーンはB7が{守|まも}っているよ！E6のルーク（5）をとろう！',
        },
        fen: '6k1/1p3p2/2p1r3/8/3N4/8/8/6K1 w - - 0 1',
        solutionFrom: 'd4',
        solutionTo: 'e6',
        trapHints: [
          {
            from: 'd4',
            to: 'c6',
            message: {
              en: 'Oops! The Pawn on C6 is guarded by the Pawn on B7 — you trade Knight (3) for Pawn (1)!',
              ja: 'あぶない！C6のポーンはB7のポーンが{守|まも}っているよ。ナイト（3）がポーン（1）になっちゃう！',
            },
          },
        ],
        wrongMoveNudge: {
          en: 'Compare piece values: Knight (3) taking Rook (5) wins +2 points!',
          ja: 'コマの{点数|てんすう}をくらべよう！ナイト（3）でルーク（5）をとれば+2のおトクだよ！',
        },
        successExplanation: {
          en: 'Smart Trade! Even if Black recaptures with F7, Rook (5) minus Knight (3) = +2 points for Louis!',
          ja: 'かしこい{交換|こうかん}！とりかえされても、ルーク（5）−ナイト（3）＝+2ポイント{勝|か}ちだよ！',
        },
        overlay: {
          arrows: [
            { from: 'd4', to: 'e6', tone: 'snack' },
            { from: 'b7', to: 'c6', tone: 'danger', dashed: true },
          ],
          squares: [
            { square: 'e6', tone: 'snack', badge: '+2' },
            { square: 'c6', tone: 'danger', badge: '×' },
          ],
        },
      },
      {
        id: 'l1-05-p3',
        title: { en: 'Count 2 vs. 1 (Cheapest First!)', ja: '2{対|たい}1！やすいコマからとろう！' },
        prompt: {
          en: 'Two of your pieces attack the Rook on E5. Capture with your CHEAPEST piece first!',
          ja: '2つのコマがE5のルークをねらっているよ。やすいほうから先にとろう！',
        },
        hint: {
          en: 'Knight (3) is cheaper than Rook (5) — capture with the Knight on C4 first!',
          ja: 'ナイト（3）はルーク（5）よりやすいよ！C4のナイトからE5をとろう！',
        },
        fen: '6k1/8/3p4/4r3/2N5/8/8/4R1K1 w - - 0 1',
        solutionFrom: 'c4',
        solutionTo: 'e5',
        trapHints: [
          {
            from: 'e1',
            to: 'e5',
            message: {
              en: 'Close! Rook takes first only wins +1 after trades. Capture with your CHEAPEST piece (Knight) first to win +3!',
              ja: 'おしい！ルークからだと+1だけ。やすいナイトからとれば+3ポイントも{勝|か}てるよ！',
            },
          },
        ],
        wrongMoveNudge: {
          en: 'Use the 2-vs-1 rule: always send your cheaper attacker (Knight) in first!',
          ja: '2{対|たい}1のルールだよ！やすいほうのナイトから先にとろう！',
        },
        successExplanation: {
          en: 'Cheapest First! Knight (3) takes Rook (5), Pawn takes Knight, Rook (5) takes Pawn (1) = +3 net!',
          ja: 'ナイス計算！ナイトからとれば、ぜんぶ{交換|こうかん}して+3ポイントもおトクになるよ！',
        },
        overlay: {
          arrows: [
            { from: 'c4', to: 'e5', tone: 'snack' },
            { from: 'e1', to: 'e5', tone: 'gold', dashed: true },
          ],
          squares: [
            { square: 'e5', tone: 'snack', badge: '+3' },
            { square: 'c4', tone: 'gold', badge: '1st' },
          ],
        },
      },
    ],
    quiz: [
      {
        id: 'l1-05-q1',
        question: {
          en: 'What is a "hanging piece" (Free Snack)?',
          ja: '「ハンギングピース（フリースナック）」ってなに？',
        },
        options: [
          {
            id: 'a',
            label: {
              en: 'An enemy piece nobody is defending!',
              ja: 'だれにも{守|まも}られていない{敵|てき}のコマ！',
            },
            isCorrect: true,
            feedback: {
              en: 'Yes! You can scoop it up safely for free!',
              ja: 'せいかい！{守|まも}りがないからタダでとれちゃうよ！',
            },
          },
          {
            id: 'b',
            label: {
              en: 'A piece standing on the edge of the board',
              ja: 'ばんのはしっこにあるコマ',
            },
            isCorrect: false,
            feedback: {
              en: 'Edge pieces can still be guarded — hanging means undefended!',
              ja: 'はしっこでも{守|まも}りがあればタダ{取|ど}りじゃないよ。',
            },
          },
          {
            id: 'c',
            label: {
              en: 'A piece guarded by two defenders',
              ja: '2つのコマに{守|まも}られているコマ',
            },
            isCorrect: false,
            feedback: {
              en: 'That is heavily guarded! Hanging means zero defenders.',
              ja: 'それはかたく{守|まも}られているね！タダ{取|ど}りは{守|まも}り0こ！',
            },
          },
        ],
      },
      {
        id: 'l1-05-q2',
        question: {
          en: 'Knight (3) trades for Rook (5) — how many points won?',
          ja: 'ナイト（3）でルーク（5）と{交換|こうかん}したら、なん{点|てん}おトク？',
        },
        options: [
          {
            id: 'a',
            label: { en: '+1 point', ja: '+1ポイント' },
            isCorrect: false,
            feedback: {
              en: 'Check the math: 5 minus 3 equals 2!',
              ja: 'ひきざんしてみよう！5 − 3 はいくつかな？',
            },
          },
          {
            id: 'b',
            label: { en: '+2 points!', ja: '+2ポイント！' },
            isCorrect: true,
            feedback: {
              en: 'Right on! 5 − 3 = +2 points — a winning trade!',
              ja: '大せいかい！5 − 3 ＝ +2ポイントのおトクな{交換|こうかん}だよ！',
            },
          },
          {
            id: 'c',
            label: { en: '+5 points', ja: '+5ポイント' },
            isCorrect: false,
            feedback: {
              en: 'Subtract the Knight (3) you traded away: 5 − 3 = +2!',
              ja: 'わたしたナイト（3）をひくから、+2ポイントだよ！',
            },
          },
        ],
      },
      {
        id: 'l1-05-q3',
        question: {
          en: 'With 2 attackers vs. 1 defender, which attacker goes FIRST?',
          ja: '2つのコマで1つをねらうとき、どっちのコマが{先|さき}にいく？',
        },
        options: [
          {
            id: 'a',
            label: {
              en: 'Your Queen every time',
              ja: 'いつもクイーンから',
            },
            isCorrect: false,
            feedback: {
              en: 'No! Sending your Queen first lets a cheaper piece take her!',
              ja: 'クイーンを{先|さき}にだすと、とられちゃうから{危険|きけん}だよ！',
            },
          },
          {
            id: 'b',
            label: {
              en: 'Your CHEAPEST piece first!',
              ja: 'いちばんやすいコマから！',
            },
            isCorrect: true,
            feedback: {
              en: 'Super smart! Cheapest first saves your big pieces and wins more points!',
              ja: 'かしこいね！やすいコマからいけば、{大|おお}きいコマが{安全|あんぜん}だよ！',
            },
          },
          {
            id: 'c',
            label: {
              en: 'The one farthest from the King',
              ja: 'キングからいちばん{遠|とお}いコマ',
            },
            isCorrect: false,
            feedback: {
              en: 'Always count piece values and send your CHEAPEST piece first!',
              ja: '{点数|てんすう}のひくい（やすい）コマから{先|さき}にいこう！',
            },
          },
        ],
      },
    ],
  },

  // =========================================================================
  // LEVEL 1 — LESSON 06: CHECKMATE PATTERNS
  // =========================================================================
  {
    id: 'l1-06-checkmate',
    level: 1,
    number: 6,
    pieceIcon: 'r',
    title: {
      en: 'Checkmate Patterns — Super Finishers!',
      ja: 'チェックメイトの{必殺技|ひっさつわざ}',
    },
    shortSubtitle: {
      en: 'Finish the game in 1 super move!',
      ja: '1{手|て}でチェックメイトをきめよう！',
    },
    conceptSummary: {
      en: 'Learn 3 classic finishers: Back-Rank Mate (trapped by pawns), Ladder Mate (two Rooks boxing), and Kiss of Death (protected Queen next to the King)!',
      ja: 'バックランクメイト・ラダーメイト・キスオブデス（クイーンの{近|ちか}く）の3つの{必殺技|ひっさつわざ}をおぼえよう！',
    },
    demo: {
      title: { en: 'Back-Rank Mate', ja: 'バックランクメイト' },
      intro: {
        en: 'Black’s own pawns trap the King on row 8! Watch the Rook zoom to D8 for Checkmate!',
        ja: '{黒|くろ}のポーンがじゃまでキングが{逃|に}げられないよ！ルークをD8にすすめるとチェックメイト！',
      },
      fen: '6k1/5ppp/8/8/8/8/8/3R2K1 w - - 0 1',
      from: 'd1',
      to: 'd8',
      afterCaption: {
        en: 'CHECKMATE! The King is attacked along row 8 and blocked by its own pawns on F7, G7, and H7!',
        ja: 'チェックメイト！8だんめのルークから{逃|に}げたくても、じぶんのポーンがブロックしているよ！',
      },
      overlay: {
        arrows: [{ from: 'd8', to: 'g8', tone: 'mate' }],
        squares: [
          { square: 'd8', tone: 'gold', badge: '#' },
          { square: 'g8', tone: 'mate', badge: '!' },
          { square: 'f7', tone: 'danger', badge: '■' },
          { square: 'g7', tone: 'danger', badge: '■' },
          { square: 'h7', tone: 'danger', badge: '■' },
        ],
      },
    },
    puzzles: [
      {
        id: 'l1-06-p1',
        title: { en: 'Back-Rank Mate', ja: 'バックランクメイト' },
        prompt: {
          en: 'The Black King is trapped behind its pawns. Deliver Checkmate in 1 move!',
          ja: 'ポーンにかこまれたキングを1{手|て}でチェックメイトにしよう！',
        },
        hint: {
          en: 'Zoom your Rook straight up to A8!',
          ja: 'A1のルークをまっすぐA8まであげてみよう！',
        },
        fen: '7k/6pp/8/8/8/8/8/R5K1 w - - 0 1',
        solutionFrom: 'a1',
        solutionTo: 'a8',
        trapHints: [],
        wrongMoveNudge: {
          en: 'Aim straight for row 8 so the Rook traps the King against its own pawns!',
          ja: '8だんめまであがって、ポーンのうしろのキングをつかまえよう！',
        },
        successExplanation: {
          en: 'Back-Rank Checkmate! Pawns on G7 and H7 block every escape square!',
          ja: 'バックランクメイト{達成|たっせい}！G7とH7のポーンが{壁|かべ}になって{逃|に}げられないよ！',
        },
        overlay: {
          arrows: [{ from: 'a8', to: 'h8', tone: 'mate' }],
          squares: [
            { square: 'a8', tone: 'gold', badge: '#' },
            { square: 'h8', tone: 'mate', badge: '!' },
            { square: 'g7', tone: 'danger', badge: '■' },
            { square: 'h7', tone: 'danger', badge: '■' },
          ],
        },
      },
      {
        id: 'l1-06-p2',
        title: { en: 'Ladder Mate (Two Rooks)', ja: 'ラダーメイト（2つのルーク）' },
        prompt: {
          en: 'Rook A7 already builds a wall on row 7. Bring the RIGHT Rook up for Ladder Checkmate!',
          ja: 'A7のルークが7だんめの{壁|かべ}をつくっているよ。もう1つのルークでメイトをきめよう！',
        },
        hint: {
          en: 'Move Rook B1 up to B8 — keep A7 guarding row 7!',
          ja: 'A7はそのままにして、B1のルークをB8にすすめよう！',
        },
        fen: '4k3/R7/8/8/8/8/8/1R4K1 w - - 0 1',
        solutionFrom: 'b1',
        solutionTo: 'b8',
        trapHints: [
          {
            from: 'a7',
            to: 'a8',
            message: {
              en: 'Oops! Moving Rook A7 away opens row 7, so the Black King slips out onto row 7!',
              ja: 'おしい！A7のルークを{動|うご}かすと7だんめがあいて、キングが{逃|に}げちゃうよ！',
            },
          },
        ],
        wrongMoveNudge: {
          en: 'Keep the wall on row 7 and swing the other Rook to row 8!',
          ja: '7だんめの{壁|かべ}をのこして、B1のルークを8だんめにあげよう！',
        },
        successExplanation: {
          en: 'Ladder Mate! Rook A7 blocks row 7 like a fence while Rook B8 delivers Checkmate!',
          ja: 'ラダーメイト！A7がフェンスになって、B8でチェックメイトできたよ！',
        },
        overlay: {
          arrows: [
            { from: 'a7', to: 'h7', tone: 'pin', dashed: true },
            { from: 'b8', to: 'e8', tone: 'mate' },
          ],
          squares: [
            { square: 'b8', tone: 'gold', badge: '#' },
            { square: 'e8', tone: 'mate', badge: '!' },
          ],
        },
      },
      {
        id: 'l1-06-p3',
        title: { en: 'Kiss of Death (Queen + King)', ja: 'キスオブデス（クイーン＋キング）' },
        prompt: {
          en: 'Step your Queen RIGHT next to the King where your White King protects her!',
          ja: 'じぶんのキングが{守|まも}るマスで、クイーンを{相手|あいて}のキングのとなりに{置|お}こう！',
        },
        hint: {
          en: 'Move Queen G4 to G7 — protected by your King on F6!',
          ja: 'G4のクイーンをG7へ！F6のキングがしっかり{守|まも}ってくれるよ！',
        },
        fen: '7k/8/5K2/8/6Q1/8/8/8 w - - 0 1',
        solutionFrom: 'g4',
        solutionTo: 'g7',
        trapHints: [
          {
            from: 'g4',
            to: 'g8',
            message: {
              en: 'Watch out! On G8 your King on F6 cannot reach to defend — the Black King captures your Queen!',
              ja: 'あぶない！G8はF6のキングの{手|て}がとどかないから、クイーンをとられてしまうよ！',
            },
          },
        ],
        wrongMoveNudge: {
          en: 'Put your Queen right next to the corner King on a square protected by King F6!',
          ja: 'F6のキングに{守|まも}られながら、H8のキングのとなりにいくマスをさがそう！',
        },
        successExplanation: {
          en: 'CHECKMATE! Your Queen hugs the King on G7 and King F6 guards her so Black cannot take!',
          ja: 'チェックメイト！G7のクイーンをF6のキングが{守|まも}っているから、もう{逃|に}げられないよ！',
        },
        overlay: {
          arrows: [
            { from: 'f6', to: 'g7', tone: 'snack' },
            { from: 'g7', to: 'h8', tone: 'mate' },
          ],
          squares: [
            { square: 'g7', tone: 'gold', badge: '#' },
            { square: 'h8', tone: 'mate', badge: '!' },
            { square: 'f6', tone: 'snack', badge: '🛡' },
          ],
        },
      },
    ],
    quiz: [
      {
        id: 'l1-06-q1',
        question: {
          en: 'Why is the enemy King trapped in a Back-Rank Mate?',
          ja: 'バックランクメイトで{敵|てき}のキングが{逃|に}げられないのはなぜ？',
        },
        options: [
          {
            id: 'a',
            label: {
              en: 'Its own Pawns block the escape squares!',
              ja: 'じぶんのポーンが{逃|に}げるマスをふさいでいるから！',
            },
            isCorrect: true,
            feedback: {
              en: 'Yes! Always remember to make a little air hole ("luft") for your King later!',
              ja: 'せいかい！じぶんのキングにも{逃|に}げみちをつくってあげようね！',
            },
          },
          {
            id: 'b',
            label: {
              en: 'Because the board is upside down',
              ja: 'ばんがさかさまになっているから',
            },
            isCorrect: false,
            feedback: {
              en: 'It is blocked by its own pawns standing right in front of it!',
              ja: 'じぶんのポーンがまえで{壁|かべ}になっているからだよ！',
            },
          },
          {
            id: 'c',
            label: {
              en: 'Because Knights guard the back row',
              ja: 'ナイトがうしろを{守|まも}っているから',
            },
            isCorrect: false,
            feedback: {
              en: 'In a Back-Rank Mate, the King’s OWN pawns trap it!',
              ja: 'バックランクではじぶんのポーンが{逃|に}げみちをふさいでしまうんだ！',
            },
          },
        ],
      },
      {
        id: 'l1-06-q2',
        question: {
          en: 'In a Ladder Mate with TWO Rooks, what does the second Rook do?',
          ja: '2つのルークのラダーメイトで、もう1つのルークのやくわりは？',
        },
        options: [
          {
            id: 'a',
            label: {
              en: 'It hides in the corner to rest',
              ja: 'すみっこにかくれてやすむ',
            },
            isCorrect: false,
            feedback: {
              en: 'Both Rooks work as a team — one checks, the other builds a wall!',
              ja: '2つで{協力|きょうりょく}して、1つが{壁|かべ}をつくるんだよ！',
            },
          },
          {
            id: 'b',
            label: {
              en: 'It builds a wall on the next row so the King cannot escape!',
              ja: 'つぎの{段|だん}に{壁|かべ}をつくってキングを{逃|に}がさない！',
            },
            isCorrect: true,
            feedback: {
              en: 'Awesome! Step by step, row by row, right to Checkmate!',
              ja: 'だいせいかい！1{段|だん}ずつおいつめてチェックメイトだよ！',
            },
          },
          {
            id: 'c',
            label: {
              en: 'It promotes into a Queen',
              ja: 'クイーンにしんかする',
            },
            isCorrect: false,
            feedback: {
              en: 'Only pawns promote — Rooks build a wall together!',
              ja: 'しんかはポーンだけ。ルークは{壁|かべ}をつくって{協力|きょうりょく}するよ！',
            },
          },
        ],
      },
      {
        id: 'l1-06-q3',
        question: {
          en: "In the Kiss of Death, why can't the enemy King capture your Queen?",
          ja: 'キスオブデスで、{敵|てき}のキングがクイーンをとれないのはなぜ？',
        },
        options: [
          {
            id: 'a',
            label: {
              en: 'Kings are not allowed to capture Queens',
              ja: 'キングはクイーンをとれないルールだから',
            },
            isCorrect: false,
            feedback: {
              en: 'Kings CAN capture undefended Queens! Your Queen must be protected!',
              ja: '{守|まも}りがないととられちゃうよ！{味方|みかた}の{守|まも}りが{必要|ひつよう}だよ。',
            },
          },
          {
            id: 'b',
            label: {
              en: 'Because your own King (or another piece) protects her!',
              ja: 'じぶんのキングや{味方|みかた}がクイーンを{守|まも}っているから！',
            },
            isCorrect: true,
            feedback: {
              en: 'Spot on! Team protection seals the Checkmate!',
              ja: 'ぴんぽーん！{味方|みかた}が{守|まも}ってくれているからチェックメイトになるんだ！',
            },
          },
          {
            id: 'c',
            label: {
              en: 'Because the Queen jumps over the King',
              ja: 'クイーンがキングをとびこすから',
            },
            isCorrect: false,
            feedback: {
              en: 'Queens stay next to the King protected by a teammate!',
              ja: 'となりに{置|お}いて、{味方|みかた}に{守|まも}ってもらうんだよ！',
            },
          },
        ],
      },
    ],
  },

  // =========================================================================
  // LEVEL 2 — LESSON 01: OPENING SUPERPOWERS
  // =========================================================================
  {
    id: 'l2-01-opening',
    level: 2,
    number: 1,
    pieceIcon: 'k',
    title: {
      en: 'Opening Superpowers',
      ja: '{序盤|じょばん}の3{大|だい}ルール',
    },
    shortSubtitle: {
      en: 'Golden Center, Wake Up Pieces, Castle!',
      ja: '{中央|ちゅうおう}・コマをだす・キャスリング！',
    },
    conceptSummary: {
      en: 'Start every game strong with 3 superpowers: 1) Grab the Golden Center (d4, e4, d5, e5), 2) Wake up Knights & Bishops, and 3) Castle (O-O) early to keep your King safe!',
      ja: 'ゲームのさいしょは3つのルール！①{黄金|おうごん}のセンターをねらう ②ナイトとビショップをおこす ③はやめにキャスリングでキングを{守|まも}る！',
    },
    demo: {
      title: { en: 'Kingside Castling (O-O) & Golden Center', ja: 'キャスリング（O-O）と{黄金|おうごん}のセンター' },
      intro: {
        en: 'Watch the White King slide TWO squares to G1 — the Rook hops right over to F1 in the same turn!',
        ja: 'しろのキングがG1へ2マスすすむと、ルークがクルッとF1へとんでくるよ！',
      },
      fen: '4k2r/5ppp/2n5/2b1p3/2B1P3/5N2/5PPP/4K2R w K - 0 1',
      from: 'e1',
      to: 'g1',
      afterCaption: {
        en: 'Castling (O-O)! Your King hides behind 3 cozy pawns while your Rook wakes up toward the center!',
        ja: 'キャスリング{成功|せいこう}！キングは3つのポーンのうしろで{安心|あんぜん}、ルークも{中央|ちゅうおう}でかつやくできるよ！',
      },
      overlay: {
        arrows: [
          { from: 'e1', to: 'g1', tone: 'castle' },
          { from: 'h1', to: 'f1', tone: 'castle', curved: true },
        ],
        squares: [
          { square: 'd4', tone: 'gold', badge: '★' },
          { square: 'e4', tone: 'gold', badge: '★' },
          { square: 'd5', tone: 'gold', badge: '★' },
          { square: 'e5', tone: 'gold', badge: '★' },
          { square: 'g1', tone: 'castle', badge: '🛡' },
          { square: 'f1', tone: 'castle' },
        ],
      },
    },
    puzzles: [
      {
        id: 'l2-01-p1',
        title: { en: 'Grab the Golden Center', ja: '{黄金|おうごん}のセンターをつかめ！' },
        prompt: {
          en: 'Open the game strong by claiming one of the 4 Golden Center squares!',
          ja: '4つの{黄金|おうごん}のセンター（d4・e4・d5・e5）をねらって、つよい1{手|て}めをさそう！',
        },
        hint: {
          en: 'Push your center Pawn two steps from E2 to E4!',
          ja: 'E2のポーンを2マスまえのE4にすすめよう！',
        },
        fen: '4k3/3pp3/8/8/8/8/P3P2P/4K3 w - - 0 1',
        solutionFrom: 'e2',
        solutionTo: 'e4',
        trapHints: [
          {
            from: 'a2',
            to: 'a3',
            message: {
              en: 'Edge pawns do not help control the Golden Center! Try your center Pawn E2 → E4!',
              ja: 'はしっこのポーンでは{中央|ちゅうおう}をとれないよ！まんなかのE2→E4をためそう！',
            },
          },
          {
            from: 'a2',
            to: 'a4',
            message: {
              en: 'Edge pawns do not help control the Golden Center! Try your center Pawn E2 → E4!',
              ja: 'はしっこのポーンでは{中央|ちゅうおう}をとれないよ！まんなかのE2→E4をためそう！',
            },
          },
          {
            from: 'h2',
            to: 'h3',
            message: {
              en: 'Edge pawns do not help control the Golden Center! Try your center Pawn E2 → E4!',
              ja: 'はしっこのポーンでは{中央|ちゅうおう}をとれないよ！まんなかのE2→E4をためそう！',
            },
          },
          {
            from: 'h2',
            to: 'h4',
            message: {
              en: 'Edge pawns do not help control the Golden Center! Try your center Pawn E2 → E4!',
              ja: 'はしっこのポーンでは{中央|ちゅうおう}をとれないよ！まんなかのE2→E4をためそう！',
            },
          },
        ],
        wrongMoveNudge: {
          en: 'Aim right into the Golden Center (d4, e4, d5, e5) with your E2 Pawn!',
          ja: '{黄金|おうごん}のセンターをねらって、E2のポーンをまえにすすめよう！',
        },
        successExplanation: {
          en: 'Opening Superpower #1! Pawn E4 claims the Golden Center and opens paths for your Queen and Bishop!',
          ja: 'スーパーパワー①！E4で{中央|ちゅうおう}をとって、クイーンとビショップの{道|みち}もひらいたよ！',
        },
        overlay: {
          arrows: [{ from: 'e2', to: 'e4', tone: 'gold' }],
          squares: [
            { square: 'd4', tone: 'gold', badge: '★' },
            { square: 'e4', tone: 'gold', badge: '!' },
            { square: 'd5', tone: 'gold', badge: '★' },
            { square: 'e5', tone: 'gold', badge: '★' },
          ],
        },
      },
      {
        id: 'l2-01-p2',
        title: { en: 'Wake Up the Knight', ja: 'ナイトをおこそう！' },
        prompt: {
          en: 'Wake up your Knight toward the center — NOT to the rim!',
          ja: 'はしっこじゃなくて、{中央|ちゅうおう}にむかってナイトをおこそう！',
        },
        hint: {
          en: 'Jump your Knight from G1 to F3 — attacking E5 and aiming at the center!',
          ja: 'G1のナイトをF3にジャンプさせよう！E5のポーンもねらえるよ！',
        },
        fen: '4k3/3p4/8/4p3/4P3/8/5PPP/4K1N1 w - - 0 1',
        solutionFrom: 'g1',
        solutionTo: 'f3',
        trapHints: [
          {
            from: 'g1',
            to: 'h3',
            message: {
              en: 'Remember the rhyme: "A Knight on the rim is dim!" On H3 it barely reaches any center squares.',
              ja: 'はしっこのナイトは{弱|よわ}いよ！H3だと{中央|ちゅうおう}にほとんどとどかないんだ。',
            },
          },
        ],
        wrongMoveNudge: {
          en: 'Bring the Knight closer to the Golden Center — try F3!',
          ja: 'ナイトを{黄金|おうごん}のセンターに{近|ちか}づけるマス（F3）にジャンプさせよう！',
        },
        successExplanation: {
          en: 'Opening Superpower #2! From F3 your Knight controls 8 squares and attacks the pawn on E5!',
          ja: 'スーパーパワー②！F3のナイトは{元気|げんき}いっぱいで、E5のポーンもねらえるよ！',
        },
        overlay: {
          arrows: [
            { from: 'g1', to: 'f3', tone: 'gold' },
            { from: 'f3', to: 'e5', tone: 'fork' },
          ],
          squares: [
            { square: 'd4', tone: 'gold', badge: '★' },
            { square: 'e4', tone: 'gold', badge: '★' },
            { square: 'd5', tone: 'gold', badge: '★' },
            { square: 'e5', tone: 'fork' },
            { square: 'f3', tone: 'snack', badge: '!' },
          ],
        },
      },
      {
        id: 'l2-01-p3',
        title: { en: 'Castle Early (O-O)', ja: 'はやめにキャスリング（O-O）' },
        prompt: {
          en: 'Protect your King AND wake up your Rook in ONE move! Tap your King, then tap G1.',
          ja: '1{手|て}でキングを{守|まも}ってルークをおこそう！キングをおしてからG1をタップ！',
        },
        hint: {
          en: 'Tap your King on E1, then tap TWO squares right on G1 to Castle!',
          ja: 'E1のキングをタップしてから、2マス{右|みぎ}のG1をタップするとキャスリングできるよ！',
        },
        fen: '4k3/4q3/3p4/4p3/2B1P3/5N2/5PPP/4K2R w K - 0 1',
        solutionFrom: 'e1',
        solutionTo: 'g1',
        trapHints: [
          {
            from: 'e1',
            to: 'f1',
            message: {
              en: 'Watch out! Stepping only 1 square to F1 loses your castling superpower and traps your Rook!',
              ja: 'もったいない！F1に1マスだけ{動|うご}くとキャスリングできなくなり、ルークがとじこめられるよ！',
            },
          },
        ],
        wrongMoveNudge: {
          en: 'To Castle Kingside (O-O), move your King TWO squares right from E1 to G1!',
          ja: 'キャスリング（O-O）は、E1のキングをG1まで2マス{右|みぎ}に{動|うご}かすよ！',
        },
        successExplanation: {
          en: 'Opening Superpower #3! Kingside Castling tucked your King safely behind F2–G2–H2 and activated your Rook on F1!',
          ja: 'スーパーパワー③！キングはF2・G2・H2のうしろで{安全|あんぜん}、ルークはF1でかつやくできるよ！',
        },
        overlay: {
          arrows: [
            { from: 'e1', to: 'g1', tone: 'castle' },
            { from: 'h1', to: 'f1', tone: 'castle', curved: true },
          ],
          squares: [
            { square: 'g1', tone: 'castle', badge: '🛡' },
            { square: 'f1', tone: 'castle' },
            { square: 'f2', tone: 'snack' },
            { square: 'g2', tone: 'snack' },
            { square: 'h2', tone: 'snack' },
          ],
        },
      },
    ],
    quiz: [
      {
        id: 'l2-01-q1',
        question: {
          en: 'Which 4 squares make up the "Golden Center"?',
          ja: '「{黄金|おうごん}のセンター」はどの4マス？',
        },
        options: [
          {
            id: 'a',
            label: { en: 'a1, h1, a8, h8', ja: 'a1・h1・a8・h8（4つのかど）' },
            isCorrect: false,
            feedback: {
              en: 'Those are the 4 corners! The Golden Center is right in the middle.',
              ja: 'それは4つのかどだね。{黄金|おうごん}のセンターはどまんなかだよ！',
            },
          },
          {
            id: 'b',
            label: { en: 'd4, e4, d5, e5', ja: 'd4・e4・d5・e5' },
            isCorrect: true,
            feedback: {
              en: 'Bingo! Pieces standing near d4, e4, d5, e5 reach the whole board!',
              ja: 'だいせいかい！d4・e4・d5・e5をおさえると、ばんぜんたいをコントロールできるよ！',
            },
          },
          {
            id: 'c',
            label: { en: 'a4, b4, g4, h4', ja: 'a4・b4・g4・h4' },
            isCorrect: false,
            feedback: {
              en: 'Those are on the edges — the Golden Center is d4, e4, d5, e5!',
              ja: 'それははしっこだね。どまんなかのd4・e4・d5・e5だよ！',
            },
          },
        ],
      },
      {
        id: 'l2-01-q2',
        question: {
          en: 'Why is "A Knight on the rim is dim" famous?',
          ja: '「はしっこのナイトは{弱|よわ}い」というのはなぜ？',
        },
        options: [
          {
            id: 'a',
            label: {
              en: 'An edge Knight attacks fewer squares than one in the center!',
              ja: 'はしっこのナイトは、{中央|ちゅうおう}よりとどくマスがすくないから！',
            },
            isCorrect: true,
            feedback: {
              en: 'Yes! A corner Knight reaches only 2 squares, while a center Knight reaches 8!',
              ja: 'せいかい！かどだと2マス、まんなかだと8マスもとどくよ！',
            },
          },
          {
            id: 'b',
            label: {
              en: 'Knights turn into pawns on the edge',
              ja: 'はしっこだとポーンにかわるから',
            },
            isCorrect: false,
            feedback: {
              en: 'Knights stay Knights, they just have way fewer squares to jump to!',
              ja: 'ポーンにはならないけど、とべるマスがすごくへっちゃうんだ！',
            },
          },
          {
            id: 'c',
            label: {
              en: 'You are not allowed to move to the edge',
              ja: 'はしっこに{動|うご}かしてはダメなルールだから',
            },
            isCorrect: false,
            feedback: {
              en: 'It is legal, just weaker because it attacks fewer squares!',
              ja: 'ルール{違反|いはん}じゃないけど、{中央|ちゅうおう}のほうがずっと{強|つよ}いよ！',
            },
          },
        ],
      },
      {
        id: 'l2-01-q3',
        question: {
          en: 'What TWO things does Castling (O-O) do?',
          ja: 'キャスリング（O-O）は、どんな2つのいいことがある？',
        },
        options: [
          {
            id: 'a',
            label: {
              en: 'Promotes a Pawn and takes a Queen',
              ja: 'ポーンをしんかさせて、クイーンをとる',
            },
            isCorrect: false,
            feedback: {
              en: 'Castling uses your King and Rook to get safe and active!',
              ja: 'キャスリングはキングとルークを{同時|どうじ}に{動|うご}かす{技|わざ}だよ！',
            },
          },
          {
            id: 'b',
            label: {
              en: 'Protects your King AND wakes up your Rook!',
              ja: 'キングを{守|まも}って、ルークをおこしてくれる！',
            },
            isCorrect: true,
            feedback: {
              en: 'Double Superpower! Safe King + Active Rook in one single turn!',
              ja: 'スーパーパワー！1{手|て}でキングを{安全|あんぜん}にしてルークも{中央|ちゅうおう}へだせるよ！',
            },
          },
          {
            id: 'c',
            label: {
              en: 'Adds an extra Bishop to the board',
              ja: 'ビショップが1つふえる',
            },
            isCorrect: false,
            feedback: {
              en: 'No extra pieces — it protects your King AND wakes up your Rook!',
              ja: 'コマはふえないよ。キングを{守|まも}り、ルークをおこすんだ！',
            },
          },
        ],
      },
    ],
  },
] as const

export const COMING_SOON_L2_LESSONS: readonly ComingSoonLesson[] = [
  {
    id: 'l2-02-removing-defender',
    level: 2,
    number: 2,
    pieceIcon: 'r',
    title: {
      en: 'Removing the Defender',
      ja: '{守|まも}りのコマをどかそう！',
    },
    shortSubtitle: {
      en: 'Chase or capture the bodyguard first.',
      ja: 'ボディガードをどかしてねらうよ！',
    },
  },
  {
    id: 'l2-03-deflection',
    level: 2,
    number: 3,
    pieceIcon: 'b',
    title: {
      en: 'Deflection & Decoy',
      ja: 'おびきよせ{作戦|さくせん}',
    },
    shortSubtitle: {
      en: 'Lure an enemy piece off its guard square.',
      ja: '{敵|てき}のコマをべつのマスへさそいこむよ！',
    },
  },
  {
    id: 'l2-04-trapping',
    level: 2,
    number: 4,
    pieceIcon: 'n',
    title: {
      en: 'Trapping Pieces',
      ja: 'コマをつかまえろ！',
    },
    shortSubtitle: {
      en: 'Take away every escape square!',
      ja: '{逃|に}げるマスをぜんぶふさいでゲット！',
    },
  },
  {
    id: 'l2-05-combos',
    level: 2,
    number: 5,
    pieceIcon: 'q',
    title: {
      en: '2-Move Tactical Combos',
      ja: '2{手|て}のコンボ！',
    },
    shortSubtitle: {
      en: 'Chain two super-moves together!',
      ja: '2つの{技|わざ}をつなげてきめよう！',
    },
  },
  {
    id: 'l2-06-mate-in-2',
    level: 2,
    number: 6,
    pieceIcon: 'p',
    title: {
      en: 'Checkmate in 2 & Promotion',
      ja: '2{手|て}メイトとプロモーション',
    },
    shortSubtitle: {
      en: 'Upgrade pawns and finish strong!',
      ja: 'ポーンをしんかさせてフィニッシュ！',
    },
  },
] as const

export function getStrategyLesson(id: StrategyLessonId): StrategyLesson {
  return STRATEGY_LESSONS.find((lesson) => lesson.id === id) ?? STRATEGY_LESSONS[0]
}

export function getNextStrategyLessonId(id: StrategyLessonId): StrategyLessonId | null {
  const index = STRATEGY_LESSONS.findIndex((lesson) => lesson.id === id)
  if (index < 0 || index >= STRATEGY_LESSONS.length - 1) {
    return null
  }
  return STRATEGY_LESSONS[index + 1].id
}
