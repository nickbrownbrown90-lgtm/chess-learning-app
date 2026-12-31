import { Chess, type Color, type Move, type PieceSymbol, type Square } from 'chess.js'

export type ThemeMode = 'blocky' | 'classic'
export type PieceColor = Color
export type PieceType = PieceSymbol
export type PromotionPiece = 'q' | 'r' | 'b' | 'n'

export interface BoardPiece {
  type: PieceType
  color: PieceColor
}

export interface BoardSquareData {
  square: Square
  file: string
  rank: number
  isLight: boolean
  piece: BoardPiece | null
  isDanger: boolean
}

export interface LastMove {
  from: Square
  to: Square
}

export interface PendingPromotion {
  from: Square
  to: Square
  color: PieceColor
}

export type DrawReason =
  | 'stalemate'
  | 'insufficient_material'
  | 'threefold_repetition'
  | 'fifty_move_rule'
  | 'agreement_or_other'

export type GameOutcome =
  | { status: 'playing' }
  | { status: 'checkmate'; winner: PieceColor }
  | { status: 'stalemate'; reason: 'stalemate' }
  | { status: 'draw'; reason: DrawReason }

export interface LegalTargetMeta {
  isCapture: boolean
  isPromotion: boolean
}

export interface GameSnapshot {
  fen: string
  turn: PieceColor
  squares: BoardSquareData[]
  dangerSquares: Set<Square>
  legalMovesBySquare: Map<Square, Map<Square, LegalTargetMeta>>
  history: Move[]
  moveCount: number
  lastMove: LastMove | null
  inCheck: boolean
  checkedKingSquare: Square | null
  canUndo: boolean
  outcome: GameOutcome
}

export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const
export const RANKS = [8, 7, 6, 5, 4, 3, 2, 1] as const

export const PIECE_NAMES: Record<PieceType, string> = {
  p: 'Pawn',
  n: 'Knight',
  b: 'Bishop',
  r: 'Rook',
  q: 'Queen',
  k: 'King',
}

export const PROMOTION_PIECES: PromotionPiece[] = ['q', 'r', 'b', 'n']

export function colorLabel(color: PieceColor): string {
  return color === 'w' ? 'White' : 'Black'
}

export function drawReasonLabel(reason: DrawReason): string {
  switch (reason) {
    case 'stalemate':
      return 'Stalemate'
    case 'insufficient_material':
      return 'Insufficient material'
    case 'threefold_repetition':
      return 'Threefold repetition'
    case 'fifty_move_rule':
      return '50-move rule'
    case 'agreement_or_other':
      return 'Draw'
  }
}

export function buildAllSquares(): Square[] {
  const result: Square[] = []
  for (const rank of RANKS) {
    for (const file of FILES) {
      result.push(`${file}${rank}` as Square)
    }
  }
  return result
}

const ALL_SQUARES = buildAllSquares()

/**
 * Stateful wrapper around chess.js providing snapshots, Danger Vision attack
 * grids, legal-move queries, promotion checks, and safe 1-ply undo.
 */
export class ChessEngine {
  private readonly chess: Chess

  constructor(fen?: string) {
    this.chess = fen ? new Chess(fen) : new Chess()
  }

  public getSnapshot(): GameSnapshot {
    const turn = this.chess.turn()
    const inCheck = this.chess.inCheck()
    const history = this.chess.history({ verbose: true })
    const lastRecord = history.length > 0 ? history[history.length - 1] : null
    const dangerSquares = this.computeDangerSquares()
    const legalMovesBySquare = new Map<Square, Map<Square, LegalTargetMeta>>()
    for (const move of this.chess.moves({ verbose: true })) {
      let fromMap = legalMovesBySquare.get(move.from)
      if (!fromMap) {
        fromMap = new Map<Square, LegalTargetMeta>()
        legalMovesBySquare.set(move.from, fromMap)
      }
      fromMap.set(move.to, {
        isCapture: move.isCapture(),
        isPromotion: Boolean(move.promotion),
      })
    }

    let checkedKingSquare: Square | null = null
    const squares: BoardSquareData[] = ALL_SQUARES.map((square) => {
      const piece = this.chess.get(square) ?? null
      if (inCheck && piece && piece.type === 'k' && piece.color === turn) {
        checkedKingSquare = square
      }
      return {
        square,
        file: square[0],
        rank: Number(square[1]),
        isLight: this.chess.squareColor(square) === 'light',
        piece: piece ? { type: piece.type, color: piece.color } : null,
        isDanger: dangerSquares.has(square),
      }
    })

    return {
      fen: this.chess.fen(),
      turn,
      squares,
      dangerSquares,
      legalMovesBySquare,
      history,
      moveCount: history.length,
      lastMove: lastRecord ? { from: lastRecord.from, to: lastRecord.to } : null,
      inCheck,
      checkedKingSquare,
      canUndo: history.length > 0,
      outcome: this.computeOutcome(turn),
    }
  }

  /**
   * Danger Vision: returns every square currently attacked by Black pieces.
   */
  public computeDangerSquares(): Set<Square> {
    const attacked = new Set<Square>()
    for (const square of ALL_SQUARES) {
      if (this.chess.isAttacked(square, 'b')) {
        attacked.add(square)
      }
    }
    return attacked
  }

  public getLegalMovesFrom(square: Square): Move[] {
    return this.chess.moves({ square, verbose: true })
  }

  public isPromotionMove(from: Square, to: Square): boolean {
    const legalMoves = this.getLegalMovesFrom(from)
    return legalMoves.some((move) => move.to === to && Boolean(move.promotion))
  }

  public makeMove(from: Square, to: Square, promotion?: PromotionPiece): Move | null {
    try {
      return this.chess.move(promotion ? { from, to, promotion } : { from, to })
    } catch {
      return null
    }
  }

  /**
   * Reverses a single half-move (ply).
   */
  public undo(): Move | null {
    return this.chess.undo()
  }

  public reset(): void {
    this.chess.reset()
  }

  public getFen(): string {
    return this.chess.fen()
  }

  public loadFen(fen: string): boolean {
    try {
      this.chess.load(fen)
      return true
    } catch {
      return false
    }
  }

  private computeOutcome(turn: PieceColor): GameOutcome {
    if (this.chess.isCheckmate()) {
      return { status: 'checkmate', winner: turn === 'w' ? 'b' : 'w' }
    }
    if (this.chess.isStalemate()) {
      return { status: 'stalemate', reason: 'stalemate' }
    }
    if (this.chess.isInsufficientMaterial()) {
      return { status: 'draw', reason: 'insufficient_material' }
    }
    if (this.chess.isThreefoldRepetition()) {
      return { status: 'draw', reason: 'threefold_repetition' }
    }
    if (this.chess.isDrawByFiftyMoves()) {
      return { status: 'draw', reason: 'fifty_move_rule' }
    }
    if (this.chess.isDraw()) {
      return { status: 'draw', reason: 'agreement_or_other' }
    }
    return { status: 'playing' }
  }
}
