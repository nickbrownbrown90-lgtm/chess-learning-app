import type { DrawReason, PieceColor, PieceType, ThemeMode } from './chessEngine'
import type { PawnWarsWinReason } from './pawnWarsEngine'

export type LanguageMode = 'en' | 'ja' | 'both'

export interface BilingualText {
  en: string
  ja: string
}

export type RubyToken =
  | { type: 'text'; value: string }
  | { type: 'ruby'; base: string; reading: string }

export const LANGUAGE_STORAGE_KEY = 'meadow_chess_language'

export function loadLanguageMode(): LanguageMode {
  if (typeof window === 'undefined' || !window.localStorage) {
    return 'both'
  }
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
    if (stored === 'en' || stored === 'ja' || stored === 'both') {
      return stored
    }
    return 'both'
  } catch {
    return 'both'
  }
}

export function saveLanguageMode(mode: LanguageMode): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return
  }
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, mode)
  } catch {
    // Ignore storage errors so language switching still works in private mode.
  }
}

const RUBY_PATTERN = /\{([^|{}]+)\|([^{}]+)\}/g

export function parseRubyTokens(ja: string): RubyToken[] {
  const tokens: RubyToken[] = []
  let lastIndex = 0
  RUBY_PATTERN.lastIndex = 0
  let match = RUBY_PATTERN.exec(ja)
  while (match !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: ja.slice(lastIndex, match.index) })
    }
    tokens.push({ type: 'ruby', base: match[1], reading: match[2] })
    lastIndex = match.index + match[0].length
    match = RUBY_PATTERN.exec(ja)
  }
  if (lastIndex < ja.length) {
    tokens.push({ type: 'text', value: ja.slice(lastIndex) })
  }
  return tokens
}

/**
 * Replaces {漢字|ふりがな} tokens with pure kana readings for accurate Web Speech pronunciation.
 * Converts 琉偉/ルイ to るい so Japanese TTS always pronounces Louis's name naturally.
 */
export function toSpeakableJa(ja: string): string {
  return ja.replace(RUBY_PATTERN, (_full, base: string, reading: string) => {
    if (base === '琉偉' || reading === 'ルイ') {
      return 'るい'
    }
    return reading
  })
}

/**
 * Strips furigana annotations for plain text / aria-label strings.
 */
export function stripRuby(ja: string): string {
  return ja.replace(RUBY_PATTERN, '$1')
}

export function bilingualPlainText(text: BilingualText, lang: LanguageMode): string {
  if (lang === 'en') return text.en
  if (lang === 'ja') return stripRuby(text.ja)
  return `${text.en} / ${stripRuby(text.ja)}`
}

export const LEARNER_NAME: BilingualText = {
  en: 'Louis',
  ja: '{琉偉|ルイ}',
}

export const UI_COPY = {
  brandTitle: {
    en: "Louis's Meadow Chess",
    ja: '{琉偉|ルイ}のメドウチェス',
  },
  modeDojo: {
    en: 'Piece Dojo',
    ja: 'こま{道場|どうじょう}',
  },
  modePawnWars: {
    en: 'Pawn Wars',
    ja: 'ポーンウォーズ',
  },
  modeFreePlay: {
    en: 'Free Play',
    ja: 'フリープレイ',
  },
  themeBlocky: {
    en: 'Blocky',
    ja: 'ブロック',
  },
  themeClassic: {
    en: 'Classic',
    ja: 'クラシック',
  },
  langEn: 'EN',
  langJa: '日本語',
  langBoth: '両方',
  emeraldsLabel: {
    en: 'Emeralds',
    ja: 'エメラルド',
  },
  undo: {
    en: 'Undo',
    ja: 'もどす',
  },
  restart: {
    en: 'Restart',
    ja: 'やり{直|なお}し',
  },
  rematch: {
    en: 'Rematch',
    ja: 'もう{一度|いちど}',
  },
  newGame: {
    en: 'New Game',
    ja: '{新|あたら}しいゲーム',
  },
  hint: {
    en: 'Hint',
    ja: 'ヒント',
  },
  briefing: {
    en: 'Briefing',
    ja: '{説明|せつめい}',
  },
  dangerVision: {
    en: 'Danger Vision',
    ja: '{危険|きけん}ゾーン',
  },
  dangerVisionShort: {
    en: 'Danger',
    ja: '{危険|きけん}',
  },
  levelShelf: {
    en: 'Mission Shelf',
    ja: 'ミッション{一覧|いちらん}',
  },
  unlockAll: {
    en: 'Unlock All',
    ja: 'ぜんぶあける',
  },
  allUnlocked: {
    en: 'All Open',
    ja: 'ぜんぶ{開放|かいほう}{中|ちゅう}',
  },
  moves: {
    en: 'Moves',
    ja: '{手数|てすう}',
  },
  best: {
    en: 'Best',
    ja: 'ベスト',
  },
  listen: {
    en: 'Listen',
    ja: '{聞|き}く',
  },
  stopReading: {
    en: 'Stop',
    ja: 'とめる',
  },
  howItMoves: {
    en: 'How it moves',
    ja: '{動|うご}きかた',
  },
  missionGoal: {
    en: 'Mission',
    ja: 'ミッション',
  },
  tipLabel: {
    en: 'Tip',
    ja: 'コツ',
  },
  letsGoLouis: {
    en: "Let's Go, Louis!",
    ja: 'いくよ、{琉偉|ルイ}！',
  },
  nextLevel: {
    en: 'Next Mission',
    ja: '{次|つぎ}のミッション',
  },
  playPawnWars: {
    en: 'Play Pawn Wars!',
    ja: 'ポーンウォーズであそぶ！',
  },
  playAgain: {
    en: 'Play Again',
    ja: 'もう{一回|いっかい}あそぶ',
  },
  tryAgain: {
    en: 'Try Again!',
    ja: 'もう{一度|いちど}ちょうせん！',
  },
  replay: {
    en: 'Replay',
    ja: 'やり{直|なお}す',
  },
  inspectBoard: {
    en: 'Inspect Board',
    ja: 'ばんを{見|み}る',
  },
  cancel: {
    en: 'Cancel',
    ja: 'やめる',
  },
  craftQueenTitle: {
    en: 'You Reached E8, Louis!',
    ja: 'E8に{着|つ}いたよ、{琉偉|ルイ}！',
  },
  craftQueenBody: {
    en: 'Both emeralds are ready! Upgrade your Villager Pawn into a Diamond Queen!',
    ja: 'エメラルドが2つそろったよ！むらびとポーンをダイヤモンドクイーンにしんかさせよう！',
  },
  craftQueenBtn: {
    en: 'Craft Diamond Queen!',
    ja: 'ダイヤモンドクイーンをつくる！',
  },
  levelClearTitle: {
    en: 'Awesome Job, Louis!',
    ja: 'すごいよ、{琉偉|ルイ}！クリア！',
  },
  newBestScore: {
    en: 'New Best Score!',
    ja: 'しんきろく！',
  },
  replayComplete: {
    en: 'Practice Complete!',
    ja: 'クリア{達成|たっせい}！',
  },
  vsBot: {
    en: 'vs. Bot',
    ja: 'ボットと{対戦|たいせん}',
  },
  twoPlayer: {
    en: '2-Player',
    ja: 'ふたりで{対戦|たいせん}',
  },
  opponentLabel: {
    en: 'Opponent',
    ja: '{対戦|たいせん}{相手|あいて}',
  },
  louisTurnWhite: {
    en: "Louis's Turn (White)",
    ja: '{琉偉|ルイ}のばん（しろ）',
  },
  louisWhite: {
    en: 'Louis (White)',
    ja: '{琉偉|ルイ}（しろ）',
  },
  botBlack: {
    en: 'Bot (Black)',
    ja: 'ボット（くろ）',
  },
  zombieThinking: {
    en: 'Zombie thinking...',
    ja: 'ゾンビが{考|かんが}え{中|ちゅう}...',
  },
  botThinking: {
    en: 'thinking...',
    ja: '{考|かんが}え{中|ちゅう}...',
  },
  pawnWarsTitle: {
    en: 'Pawn Wars',
    ja: 'ポーンウォーズ',
  },
  pawnWarsRule: {
    en: 'Hey Louis! Race one pawn to the far row, capture every enemy pawn, or finish with more pawns to win!',
    ja: '{琉偉|ルイ}、ポーンを{一番|いちばん}{上|うえ}まで{進|すす}めるか、{相手|あいて}のポーンをぜんぶとるか、{多|おお}く{残|のこ}したら{勝|か}ちだよ！',
  },
  pawnWarsWinLouis: {
    en: 'Awesome Win, Louis!',
    ja: '{勝|か}ったよ、{琉偉|ルイ}！',
  },
  pawnWarsLoseBot: {
    en: 'Zombie Broke Through!',
    ja: 'ゾンビに{突破|とっぱ}された！',
  },
  pawnWarsLoseSub: {
    en: 'Great try, Louis! Want to start a new pawn rush?',
    ja: 'ナイスチャレンジ、{琉偉|ルイ}！もう{一度|いちど}ポーンで{勝負|しょうぶ}しよう！',
  },
  pawnWarsWinSub: {
    en: 'Your pawns conquered the board, Louis!',
    ja: '{琉偉|ルイ}のポーンがボードをせいふくしたよ！',
  },
  pawnWarsDrawTitle: {
    en: 'Draw — Even Battle!',
    ja: 'ひきわけ — いい{勝負|しょうぶ}！',
  },
  freePlayTitle: {
    en: 'Free Play',
    ja: 'フリープレイ',
  },
  freePlayRule: {
    en: 'Play a full chess game, Louis! Challenge a Bot to earn emeralds & pickaxe badges, or play 2-Player together.',
    ja: '{琉偉|ルイ}、ほんかくチェスで{遊|あそ}ぼう！ボットに{勝|か}つとエメラルドとツルハシバッジがもらえるよ。ふたりでも{対戦|たいせん}できるよ！',
  },
  promoteTitle: {
    en: 'Promote Pawn, Louis!',
    ja: 'ポーンをしんかさせよう、{琉偉|ルイ}！',
  },
  checkmateTitle: {
    en: 'Checkmate!',
    ja: 'チェックメイト！',
  },
  checkmateWinLouis: {
    en: 'Amazing Checkmate, Louis!',
    ja: 'すごいチェックメイトだよ、{琉偉|ルイ}！',
  },
  stalemateTitle: {
    en: 'Stalemate',
    ja: 'ステイルメイト（ひきわけ）',
  },
  drawTitle: {
    en: 'Draw',
    ja: 'ひきわけ',
  },
  coachTitle: {
    en: 'Coach Hint',
    ja: 'コーチのヒント',
  },
  mutedNotice: {
    en: 'Sound is muted',
    ja: '{音|おと}がオフです',
  },
  lockedLabel: {
    en: 'Locked',
    ja: 'ロック{中|ちゅう}',
  },
  winsLabel: {
    en: 'Wins',
    ja: '{勝|か}ち',
  },
  pawnDiagramNote: {
    en: 'Step straight, capture diagonally',
    ja: 'まっすぐ{進|すす}んで、ななめにとる',
  },
  modeDrills: {
    en: 'Drills & Strategies',
    ja: 'ドリルと{作戦|さくせん}',
  },
  backToHub: {
    en: '← Back to Hub',
    ja: '← いちらんにもどる',
  },
  hubTitle: {
    en: 'Drills & Strategies',
    ja: 'ドリルと{作戦|さくせん}ラボ',
  },
  hubSubtitle: {
    en: 'Pick a fun mini-game or learn a super tactic, Louis!',
    ja: 'ミニゲームか{作戦|さくせん}レッスンをえらぼう、{琉偉|ルイ}！',
  },
  miniGamesSection: {
    en: 'Mini-Games & Drills',
    ja: 'ミニゲーム＆ドリル',
  },
  level1Section: {
    en: 'Level 1 — Chess Tactics for Kids',
    ja: 'レベル1 — キッズせんじゅつ',
  },
  level2Section: {
    en: 'Level 2 — Tactics & Strategy',
    ja: 'レベル2 — せんじゅつ＆{作戦|さくせん}',
  },
  comingSoon: {
    en: 'Coming Soon',
    ja: 'もうすぐ！',
  },
  playNow: {
    en: 'Play!',
    ja: 'あそぶ！',
  },
  startLesson: {
    en: 'Start Lesson',
    ja: 'はじめる',
  },
  completedLabel: {
    en: 'Cleared',
    ja: 'クリア{済|ず}み',
  },
  pawnRaceBadge: {
    en: 'Pawn Race',
    ja: 'ポーンレース',
  },
  pawnWarsCardDesc: {
    en: '8 Pawns vs. 8 Pawns! Race to the far row or capture every enemy pawn.',
    ja: 'ポーン8{体|たい}vs8{体|たい}！ゴールをねらうか、ぜんぶとろう！',
  },
  knightHuntTitle: {
    en: 'Knight Treasure Hunt',
    ja: 'ナイトの{宝|たから}さがし',
  },
  knightHuntCardDesc: {
    en: 'Race two Knights in L-jumps! First to grab 3 gold coins wins.',
    ja: '2{匹|ひき}のナイトでLじジャンプ{競争|きょうそう}！{先|さき}にコイン3つで{勝|か}ち！',
  },
  knightHuntRule: {
    en: 'Hey Louis! Hop your Knight in an L-shape (2 + 1). First to grab 3 gold coins wins! No captures.',
    ja: '{琉偉|ルイ}、ナイトでLじジャンプ（2マス＋よこ1マス）！{先|さき}にゴールドコインを3つあつめたら{勝|か}ちだよ！{取|と}り{合|あ}いはないよ。',
  },
  knightHuntDiagramNote: {
    en: 'Jumps in an L: 2 squares + 1 side',
    ja: 'Lの{形|かたち}：2マス＋よこ1マス',
  },
  friendlyBot: {
    en: 'Friendly Bot',
    ja: 'やさしいボット',
  },
  smartBot: {
    en: 'Smart Bot',
    ja: 'かしこいボット',
  },
  knightHuntWinLouis: {
    en: 'Treasure Master, Louis!',
    ja: '{宝|たから}さがしマスター、{琉偉|ルイ}！',
  },
  knightHuntLoseBot: {
    en: 'Bot Got the Coins!',
    ja: 'ボットにコインをとられた！',
  },
  knightHuntWinSub: {
    en: 'You raced to 3 gold coins first! Awesome Knight jumps!',
    ja: 'いちばんにコインを3つゲット！すごいジャンプだったね！',
  },
  knightHuntLoseSub: {
    en: 'Great hopping, Louis! Ready to race again?',
    ja: 'ナイスジャンプ、{琉偉|ルイ}！もう{一回|いっかい}レースしよう！',
  },
  coinsLabel: {
    en: 'Coins',
    ja: 'コイン',
  },
  demoStep: {
    en: 'Demo',
    ja: 'デモ',
  },
  puzzleStep: {
    en: 'Puzzle',
    ja: 'パズル',
  },
  quizStep: {
    en: 'Quiz',
    ja: 'クイズ',
  },
  playDemo: {
    en: 'Play Demo ▶',
    ja: 'デモを{見|み}る ▶',
  },
  replayDemo: {
    en: 'Replay Demo ↻',
    ja: 'もう{一回|いっかい}{見|み}る ↻',
  },
  startPuzzles: {
    en: 'Try 3 Puzzles! →',
    ja: 'パズルに{挑戦|ちょうせん}！ →',
  },
  nextPuzzle: {
    en: 'Next Puzzle →',
    ja: 'つぎのパズル →',
  },
  startQuiz: {
    en: 'Take the Quiz! →',
    ja: 'クイズに{挑戦|ちょうせん}！ →',
  },
  nextQuestion: {
    en: 'Next Question →',
    ja: 'つぎのもんだい →',
  },
  finishLesson: {
    en: 'Finish Lesson! ★',
    ja: 'レッスン{完了|かんりょう}！ ★',
  },
  nextLesson: {
    en: 'Next Lesson →',
    ja: 'つぎのレッスン →',
  },
  whyItWorks: {
    en: 'Why It Works',
    ja: 'なるほどポイント',
  },
  correctAnswer: {
    en: 'Awesome! Correct!',
    ja: 'すごい！せいかい！',
  },
  tryAnotherAnswer: {
    en: 'Good try! Pick another answer.',
    ja: 'おしいよ！べつのこたえをえらんでみよう。',
  },
  lessonCompleteTitle: {
    en: 'Lesson Complete, Louis!',
    ja: 'レッスンクリア、{琉偉|ルイ}！',
  },
  resetPuzzle: {
    en: 'Reset Puzzle',
    ja: 'やりなおす',
  },
  seeItLabel: {
    en: 'See It',
    ja: 'みてみよう',
  },
  tryItLabel: {
    en: 'Try It',
    ja: 'やってみよう',
  },
  checkItLabel: {
    en: 'Check It!',
    ja: 'クイズチェック！',
  },
} as const satisfies Record<string, BilingualText | string>

export const PIECE_NAMES_I18N: Record<PieceType, BilingualText> = {
  p: { en: 'Pawn', ja: 'ポーン' },
  r: { en: 'Rook', ja: 'ルーク' },
  n: { en: 'Knight', ja: 'ナイト' },
  b: { en: 'Bishop', ja: 'ビショップ' },
  q: { en: 'Queen', ja: 'クイーン' },
  k: { en: 'King', ja: 'キング' },
}

export const COLOR_LABELS_I18N: Record<PieceColor, BilingualText> = {
  w: { en: 'White', ja: 'しろ' },
  b: { en: 'Black', ja: 'くろ' },
}

export function drawReasonI18n(reason: DrawReason): BilingualText {
  switch (reason) {
    case 'stalemate':
      return { en: 'Stalemate', ja: 'ステイルメイト' }
    case 'insufficient_material':
      return { en: 'Not enough pieces', ja: 'こまが{足|た}りないよ' }
    case 'threefold_repetition':
      return { en: 'Same position 3 times', ja: 'おなじ{形|かたち}が3{回|かい}' }
    case 'fifty_move_rule':
      return { en: '50-move rule', ja: '50{手|て}ルール' }
    case 'agreement_or_other':
      return { en: 'Draw', ja: 'ひきわけ' }
  }
}

export function pawnWarsReasonI18n(reason: PawnWarsWinReason): BilingualText {
  switch (reason) {
    case 'promotion':
      return { en: 'Pawn reached the far row!', ja: 'ポーンがゴールに{着|つ}いた！' }
    case 'elimination':
      return { en: 'All enemy pawns captured!', ja: '{相手|あいて}のポーンをぜんぶとった！' }
    case 'most_pawns':
      return { en: 'Most pawns remaining!', ja: '{残|のこ}ったポーンが{多|おお}い！' }
  }
}

export interface DojoLevelCopy {
  title: BilingualText
  pieceLabel: BilingualText
  howItMoves: BilingualText
  shortGoal: BilingualText
  briefingIntro: BilingualText
  tip: BilingualText
  misTapNudge: BilingualText
}

export const DOJO_LEVEL_COPY: Record<1 | 2 | 3 | 4 | 5 | 6, DojoLevelCopy> = {
  1: {
    title: {
      en: 'Minecart Express',
      ja: 'トロッコエクスプレス',
    },
    pieceLabel: {
      en: 'Rook',
      ja: 'ルーク',
    },
    howItMoves: {
      en: 'Moves straight up, down, left, or right — any number of squares.',
      ja: 'たて・よこにまっすぐ、なんマスでも{進|すす}めるよ。',
    },
    shortGoal: {
      en: 'Louis, grab all 5 emeralds by riding in straight lines!',
      ja: '{琉偉|ルイ}、まっすぐな{道|みち}を{進|すす}んでエメラルドを5つあつめよう！',
    },
    briefingIntro: {
      en: 'Welcome to the Dojo, Louis! The Rook zooms along straight rows and columns just like a minecart on rails.',
      ja: '{道場|どうじょう}へようこそ、{琉偉|ルイ}！ルークはトロッコみたいに、たてとよこにまっすぐビューンと{進|すす}めるよ。',
    },
    tip: {
      en: 'Look for a straight line that lands right on each emerald!',
      ja: 'エメラルドにまっすぐ{止|と}まれるマスをさがそう！',
    },
    misTapNudge: {
      en: 'Oops, Louis! The Rook only moves straight up, down, left, or right. Try a green dot!',
      ja: 'おっと、{琉偉|ルイ}！ルークはたてとよこにしか{動|うご}けないよ。みどりのまるをタップしよう！',
    },
  },
  2: {
    title: {
      en: 'Enderman Glide',
      ja: 'エンダーマングライド',
    },
    pieceLabel: {
      en: 'Bishop',
      ja: 'ビショップ',
    },
    howItMoves: {
      en: 'Glides diagonally in any direction, always staying on the same square color.',
      ja: 'ななめにスイスイ{進|すす}むよ。ずっとおなじ{色|いろ}のマスにいるよ。',
    },
    shortGoal: {
      en: 'Louis, glide diagonally on dark squares to grab all 4 emeralds!',
      ja: '{琉偉|ルイ}、くらいマスのななめをすべってエメラルドを4つあつめよう！',
    },
    briefingIntro: {
      en: 'Nice work, Louis! The Bishop slides diagonally like an Enderman teleporting across corners.',
      ja: 'いい{調子|ちょうし}だね、{琉偉|ルイ}！ビショップはななめの{方向|ほうこう}にどこまでもすべれるよ。',
    },
    tip: {
      en: 'A Bishop never switches colors — dark squares stay dark!',
      ja: 'ビショップはマスの{色|いろ}をかえないよ。くらいマスはいつまでもくらいマス！',
    },
    misTapNudge: {
      en: 'Good try, Louis! The Bishop only slides diagonally. Follow the green dots!',
      ja: 'おしいよ、{琉偉|ルイ}！ビショップはななめにしか{動|うご}けないよ。みどりのまるをみてみよう！',
    },
  },
  3: {
    title: {
      en: 'Spider Hop',
      ja: 'スパイダージャンプ',
    },
    pieceLabel: {
      en: 'Knight',
      ja: 'ナイト',
    },
    howItMoves: {
      en: 'Jumps in an L-shape (2 squares + 1 side) and leaps right over lava & stone!',
      ja: 'Lの{形|かたち}（2マス{進|すす}んでよこに1マス）でとぶよ！マグマも{石|いし}もジャンプできるよ。',
    },
    shortGoal: {
      en: 'Louis, hop over lava and cobblestone to collect all 4 emeralds!',
      ja: '{琉偉|ルイ}、マグマと{丸石|まるいし}をとびこえてエメラルドを4つあつめよう！',
    },
    briefingIntro: {
      en: 'Time to jump, Louis! The Knight is the only piece that leaps straight over blocks in an L-shape.',
      ja: 'ジャンプのじかんだよ、{琉偉|ルイ}！ナイトだけはブロックをとびこえてLの{形|かたち}にすすめるよ。',
    },
    tip: {
      en: 'You can jump over lava and cobblestone, just do not land on them.',
      ja: 'マグマと{石|いし}の上をとびこせるけど、そのマスには{止|と}まれないよ。',
    },
    misTapNudge: {
      en: 'Almost, Louis! Knights hop in an L-shape (2 steps, then 1 step sideways). Tap a green dot!',
      ja: 'おしいよ、{琉偉|ルイ}！ナイトはLの{形|かたち}（2マス＋よこに1マス）にとぶよ。みどりのまるをタップしよう！',
    },
  },
  4: {
    title: {
      en: 'Villager March',
      ja: 'むらびとマーチ',
    },
    pieceLabel: {
      en: 'Pawn',
      ja: 'ポーン',
    },
    howItMoves: {
      en: 'Steps straight forward (2 steps on the very first move), and captures diagonally!',
      ja: 'まっすぐ1マス（さいしょだけ2マス）{進|すす}むよ。{相手|あいて}をとるときはななめまえ！',
    },
    shortGoal: {
      en: 'Louis, capture both Zombies for their emeralds, then reach E8!',
      ja: '{琉偉|ルイ}、ゾンビを2{体|たい}つかまえてエメラルドをとったら、E8まで{進|すす}もう！',
    },
    briefingIntro: {
      en: 'Ready to promote, Louis? Pawns walk straight ahead, capture Zombies diagonally, and upgrade on row 8!',
      ja: 'しんかのチャンスだよ、{琉偉|ルイ}！ポーンはまっすぐ{進|すす}んで、ななめにゾンビをとるよ。8だんめまでいくとパワーアップ！',
    },
    tip: {
      en: 'Use a 2-step first move on E2 to finish in 5 moves for 3 stars!',
      ja: 'さいしょにE2から2マス{進|すす}むと、5{手|て}で3つぼしクリアできるよ！',
    },
    misTapNudge: {
      en: 'Remember, Louis: Pawns step straight forward and only capture diagonally!',
      ja: 'わすれないでね、{琉偉|ルイ}！ポーンはまっすぐ{進|すす}んで、ななめだけにとれるよ！',
    },
  },
  5: {
    title: {
      en: 'Diamond Warrior',
      ja: 'ダイヤモンドの{戦士|せんし}',
    },
    pieceLabel: {
      en: 'Queen',
      ja: 'クイーン',
    },
    howItMoves: {
      en: 'Combines Rook + Bishop: moves straight OR diagonally any number of squares!',
      ja: 'ルークとビショップの{力|ちから}を{合|あ}わせたよ！たて・よこ・ななめにどこまでも{進|すす}めるよ。',
    },
    shortGoal: {
      en: 'Louis, sweep straight and diagonal around obstacles for all 5 emeralds!',
      ja: '{琉偉|ルイ}、じゃまなブロックをよけて、たて・よこ・ななめでエメラルドを5つあつめよう！',
    },
    briefingIntro: {
      en: 'Here comes your strongest piece, Louis! The Queen zips straight like a Rook AND diagonally like a Bishop.',
      ja: 'さいきょうのこまのとうじょうだよ、{琉偉|ルイ}！クイーンはたて・よこにも、ななめにもスーッと{動|うご}けるよ。',
    },
    tip: {
      en: 'Plan around the lava and cobblestone — every emerald is 1 move from the last!',
      ja: 'マグマと{石|いし}をよけながら、つぎのエメラルドに1{手|て}でいける{道|みち}をさがそう！',
    },
    misTapNudge: {
      en: 'Careful, Louis! The Queen cannot jump over lava or cobblestone. Pick a green dot!',
      ja: 'きをつけて、{琉偉|ルイ}！クイーンはマグマや{石|いし}をとびこせないよ。みどりのまるをえらぼう！',
    },
  },
  6: {
    title: {
      en: 'Escape the Lava',
      ja: 'マグマから{逃|に}げろ！',
    },
    pieceLabel: {
      en: 'King',
      ja: 'キング',
    },
    howItMoves: {
      en: 'Steps 1 square in any direction — and NEVER into red Danger Vision squares!',
      ja: 'どの{方向|ほうこう}にも1マスずつだけ{進|すす}めるよ。{赤|あか}い{危険|きけん}ゾーンには{入|はい}れないよ！',
    },
    shortGoal: {
      en: 'Louis, grab both emeralds, dodge the red attack squares, and reach the portal on G7!',
      ja: '{琉偉|ルイ}、{赤|あか}い{危険|きけん}マスをよけてエメラルドを2つとり、G7のポータルへ{逃|に}げよう！',
    },
    briefingIntro: {
      en: 'Final Dojo mission, Louis! Red Danger Vision squares are watched by enemy pieces. Use the cobblestone on D6 as a shield to stay safe!',
      ja: 'さいごの{道場|どうじょう}ミッションだよ、{琉偉|ルイ}！{赤|あか}いマスは{敵|てき}にねらわれているよ。D6の{丸石|まるいし}をたてにして、あんぜんにポータルへすすもう！',
    },
    tip: {
      en: 'The cobblestone on D6 blocks the Rook and Bishop attacks — making E6 safe!',
      ja: 'D6の{丸石|まるいし}がルークとビショップのこうげきをふせぐから、E6はあんぜんだよ！',
    },
    misTapNudge: {
      en: 'Watch out, Louis! The King only moves 1 square and must stay out of red Danger Vision squares!',
      ja: 'あぶないよ、{琉偉|ルイ}！キングは1マスだけしか{進|すす}めなくて、{赤|あか}い{危険|きけん}マスには{入|はい}れないよ！',
    },
  },
}

export const EMERALD_CHEERS: readonly BilingualText[] = [
  { en: 'Nice grab, Louis!', ja: 'ナイス、{琉偉|ルイ}！' },
  { en: 'Awesome move, Louis!', ja: 'すごいよ、{琉偉|ルイ}！' },
  { en: 'Shiny emerald! Way to go, Louis!', ja: 'ピカピカのエメラルド！やったね、{琉偉|ルイ}！' },
  { en: 'Super smart, Louis!', ja: 'かしこいね、{琉偉|ルイ}！' },
]

export const STUCK_REASON_I18N: Record<
  'missed_e7' | 'blocked_d5' | 'generic_stuck' | 'portal_needs_emeralds',
  BilingualText
> = {
  missed_e7: {
    en: 'Almost, Louis! You reached the top row, but missed the emerald on E7. Tap Undo to go back and capture diagonally!',
    ja: 'おしいよ、{琉偉|ルイ}！8だんめに{着|つ}いたけど、E7のエメラルドをとり{逃|のが}したよ。「もどす」をおしてななめにとろう！',
  },
  blocked_d5: {
    en: "Blocked! Pawns can't walk straight through a Zombie. Tap Undo to go back to E4 and capture diagonally on D5!",
    ja: 'ブロックされたよ！ポーンはゾンビのまうえをまっすぐ{通|とお}れないよ。「もどす」でE4にもどってD5をななめにとろう！',
  },
  generic_stuck: {
    en: 'Your piece is stuck, Louis! Tap Undo or Restart to try another route.',
    ja: 'すすめなくなっちゃった、{琉偉|ルイ}！「もどす」か「やり{直|なお}し」でべつの{道|みち}をためそう！',
  },
  portal_needs_emeralds: {
    en: 'Great scouting, Louis! Grab all remaining emeralds first, then step back into the G7 portal!',
    ja: 'いいぞ、{琉偉|ルイ}！のこりのエメラルドをぜんぶとってから、もう{一度|いちど}G7のポータルに{入|はい}ろう！',
  },
}

export function dojoHintMessage(
  kind:
    | 'collect_emerald'
    | 'capture_zombie'
    | 'reach_promotion'
    | 'reach_portal'
    | 'move_closer'
    | 'need_undo',
  targetSquare: string | null,
): BilingualText {
  const sq = targetSquare ? targetSquare.toUpperCase() : ''
  switch (kind) {
    case 'capture_zombie':
      return {
        en: `Hint for Louis: Tap ${sq} to capture the Zombie diagonally and grab its emerald!`,
        ja: `{琉偉|ルイ}へのヒント：${sq}をタップして、ゾンビをななめにとりエメラルドをゲットしよう！`,
      }
    case 'collect_emerald':
      return {
        en: `Hint for Louis: Move to ${sq} to collect that shiny emerald!`,
        ja: `{琉偉|ルイ}へのヒント：${sq}に{進|すす}んでピカピカのエメラルドをとろう！`,
      }
    case 'reach_promotion':
      return {
        en: `Hint for Louis: Step onto ${sq} to craft your Diamond Queen!`,
        ja: `{琉偉|ルイ}へのヒント：${sq}に{進|すす}んでダイヤモンドクイーンをつくろう！`,
      }
    case 'reach_portal':
      return {
        en: `Hint for Louis: Escape through the glowing Safety Portal on ${sq}!`,
        ja: `{琉偉|ルイ}へのヒント：${sq}のピカピカポータルに{入|はい}ってクリアしよう！`,
      }
    case 'move_closer':
      return {
        en: `Hint for Louis: Try stepping to ${sq} — it puts you on the fastest safe route!`,
        ja: `{琉偉|ルイ}へのヒント：${sq}に{進|すす}んでみよう！いちばんはやくてあんぜんな{道|みち}だよ。`,
      }
    case 'need_undo':
      return {
        en: 'Hint for Louis: Tap Undo to step back and grab the missed emerald or go around.',
        ja: '{琉偉|ルイ}へのヒント：「もどす」をおしてひとつまえにもどり、べつの{道|みち}をえらぼう！',
      }
  }
}

export const BOT_TIER_COPY: Record<
  'tier1' | 'tier2' | 'tier3' | 'tier4',
  {
    name: BilingualText
    description: BilingualText
    badgeName: BilingualText
  }
> = {
  tier1: {
    name: { en: 'Clueless Zombie', ja: 'のんびりゾンビ' },
    description: {
      en: 'Picks a random legal move. Great first match for Louis!',
      ja: 'ランダムに{動|うご}くよ。{琉偉|ルイ}のさいしょの{対戦|たいせん}にぴったり！',
    },
    badgeName: { en: 'Wooden Pickaxe', ja: '{木|き}のツルハシ' },
  },
  tier2: {
    name: { en: 'Greedy Goblin', ja: 'よくばりゴブリン' },
    description: {
      en: 'Always grabs a capture when one is open!',
      ja: 'とれるこまがあると、すぐにねらってくるよ！',
    },
    badgeName: { en: 'Stone Pickaxe', ja: '{石|いし}のツルハシ' },
  },
  tier3: {
    name: { en: 'Junior Miner', ja: 'みならいマイナー' },
    description: {
      en: 'Protects pieces and counts points, with fun surprises.',
      ja: 'こまの{点数|てんすう}をかぞえるけど、たまにすきがあるよ。',
    },
    badgeName: { en: 'Iron Pickaxe', ja: '{鉄|てつ}のツルハシ' },
  },
  tier4: {
    name: { en: 'Biome Boss', ja: 'バイオームボス' },
    description: {
      en: 'Looks 2 moves ahead like the Ender Dragon!',
      ja: '2{手|て}さきまで{読|よ}むつよいボスだよ！',
    },
    badgeName: { en: 'Diamond Pickaxe', ja: 'ダイヤのツルハシ' },
  },
}

export function coachHintMessage(
  kind: 'in_check' | 'hanging_piece' | 'free_capture' | 'pawn_push' | 'encourage',
  highlightSquare: string | null,
  targetSquare?: string | null,
  pieceType?: PieceType,
): BilingualText {
  const from = highlightSquare ? highlightSquare.toUpperCase() : ''
  const to = targetSquare ? targetSquare.toUpperCase() : ''
  const pieceEn = pieceType ? PIECE_NAMES_I18N[pieceType].en : 'piece'
  const pieceJa = pieceType ? PIECE_NAMES_I18N[pieceType].ja : 'こま'

  switch (kind) {
    case 'in_check':
      return {
        en: `Careful, Louis! Your King on ${from} is in check! Move it, block, or capture the attacker.`,
        ja: `きをつけて、{琉偉|ルイ}！${from}のキングがチェックされているよ！{逃|に}げるか、ブロックするか、{相手|あいて}をとろう！`,
      }
    case 'hanging_piece':
      return {
        en: `Heads up, Louis! Your ${pieceEn} on ${from} is under attack. Can you move or guard it?`,
        ja: `ちゅういしてね、{琉偉|ルイ}！${from}の${pieceJa}がねらわれているよ。{逃|に}げるか{守|まも}れるかな？`,
      }
    case 'free_capture':
      return {
        en: to
          ? `Nice spot, Louis! Your ${pieceEn} on ${from} can capture on ${to}!`
          : `Nice spot, Louis! Check out the capture on ${from}!`,
        ja: to
          ? `チャンスだよ、{琉偉|ルイ}！${from}の${pieceJa}で${to}のこまをとれるよ！`
          : `チャンスだよ、{琉偉|ルイ}！${from}のこまをとれるよ！`,
      }
    case 'pawn_push':
      return {
        en: to
          ? `Push ahead, Louis! Moving ${from} to ${to} gets your pawn closer to the goal!`
          : `Push ahead, Louis! Your pawn on ${from} has a strong step forward!`,
        ja: to
          ? `いいぞ、{琉偉|ルイ}！${from}のポーンを${to}へ{進|すす}めるとゴールに{近|ちか}づくよ！`
          : `いいぞ、{琉偉|ルイ}！${from}のポーンがまえに{進|すす}めるよ！`,
      }
    case 'encourage':
      return {
        en: 'Take your time, Louis! Look for safe squares and pieces working together.',
        ja: 'ゆっくりでだいじょうぶだよ、{琉偉|ルイ}！あんぜんなマスと、こまどうしの{協力|きょうりょく}をさがそう。',
      }
  }
}

export function themeAnnouncement(theme: ThemeMode): BilingualText {
  return theme === 'blocky'
    ? { en: 'Switched to Blocky Mode.', ja: 'ブロックモードにしたよ。' }
    : { en: 'Switched to Classic Mode.', ja: 'クラシックモードにしたよ。' }
}

export function dojoLevelUnlockedText(levelId: number): BilingualText {
  return {
    en: `Mission ${levelId} Unlocked!`,
    ja: `ミッション${levelId}があいたよ！`,
  }
}

export function earnedEmeraldsText(count: number): BilingualText {
  return {
    en: `+${count} Emeralds!`,
    ja: `エメラルド +${count}！`,
  }
}

export function badgeUnlockedText(badge: BilingualText): BilingualText {
  return {
    en: `Badge: ${badge.en}!`,
    ja: `バッジ：${badge.ja}！`,
  }
}
