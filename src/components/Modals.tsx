import React, { useState } from 'react';
import { X, Trophy, RotateCcw, Copy, Check, Volume2, VolumeX, Sparkles, Flag, Handshake } from 'lucide-react';
import { ARTIFACT_CATALOG, ASSUMPTIONS_LIST, CELL_CATALOG, getTokenImage, ROLE_META, TEAM_META } from '../game/catalog';
import { computePlayerScore } from '../game/engine';
import { ArtifactInstance, CellState, GameSettings, GameState, PendingChoice, PlayerState, UnitState } from '../game/types';
import { ArtifactIcon, AssetImg, DiceSvg } from './AssetImg';

export type InspectorSubject =
  | { kind: 'cell'; cell: CellState }
  | { kind: 'unit'; unit: UnitState; owner: PlayerState }
  | { kind: 'artifact'; artifact: ArtifactInstance }
  | { kind: 'base'; owner: PlayerState };

export const CardInspectorModal: React.FC<{ subject: InspectorSubject | null; onClose: () => void }> = ({
  subject,
  onClose,
}) => {
  if (!subject) return null;

  let title = '';
  let subtitle = '';
  let description = '';
  let imgNode: React.ReactNode = null;

  if (subject.kind === 'cell') {
    const meta = CELL_CATALOG[subject.cell.type];
    if (!subject.cell.revealed) {
      title = subject.cell.isGold ? 'Закрытая золотая клетка' : 'Закрытая клетка подземелья';
      subtitle = subject.cell.isGold ? 'Центр 3×3' : 'Неизведано';
      description = 'Наступите героем, чтобы перевернуть клетку и получить случайный поворот (0°/90°/180°/270°).';
      imgNode = (
        <div
          className="w-28 h-28 rounded-lg border-2 border-[#2d2219] flex items-center justify-center p-3 shrink-0"
          style={{
            background: subject.cell.isGold
              ? 'radial-gradient(circle at 30% 25%, #ffd966 0%, #e09f1f 55%, #a36a05 100%)'
              : 'radial-gradient(circle at 30% 25%, #4b3d57 0%, #2c2335 60%, #1a1421 100%)',
          }}
        >
          <div
            className="w-full h-full rounded-[4px] flex items-center justify-center"
            style={{
              border: subject.cell.isGold ? '2px solid rgba(110, 66, 0, 0.5)' : '1.5px solid rgba(226, 209, 240, 0.3)',
            }}
          >
            <div
              className="w-8 h-8 rotate-45"
              style={{
                border: subject.cell.isGold ? '2px solid rgba(110, 66, 0, 0.55)' : '2px solid rgba(212, 189, 230, 0.4)',
                backgroundColor: subject.cell.isGold ? 'rgba(255, 242, 179, 0.35)' : 'rgba(130, 104, 156, 0.25)',
              }}
            />
          </div>
        </div>
      );
    } else {
      title = meta.name;
      subtitle = `${subject.cell.isGold ? 'Золотая клетка · ' : ''}Поворот: ${subject.cell.rotation}°`;
      description = meta.description;
      imgNode = (
        <div className="w-28 h-28 rounded-lg border-2 border-[#3b3228] overflow-hidden shrink-0">
          <div className="w-full h-full" style={{ transform: `rotate(${subject.cell.rotation}deg)` }}>
            <AssetImg src={meta.image} alt={meta.name} />
          </div>
        </div>
      );
    }
  } else if (subject.kind === 'artifact') {
    const meta = ARTIFACT_CATALOG[subject.artifact.type];
    title = meta.name;
    subtitle = `Победные очки на базе: ${meta.vp} ПО${subject.artifact.activatedByPlayerId ? ' · Активирован' : ''}`;
    description = meta.description;
    imgNode = (
      <div className="w-24 h-24 rounded-full border-2 border-[#c8962e] bg-[#1e1812] overflow-hidden shrink-0">
        <ArtifactIcon type={subject.artifact.type} />
      </div>
    );
  } else if (subject.kind === 'unit') {
    const rMeta = ROLE_META[subject.unit.kind];
    title = subject.unit.name;
    subtitle = `ХП: ${subject.unit.hp}/${subject.unit.maxHp} · Команда: ${subject.owner.name}`;
    description = rMeta.desc;
    imgNode = (
      <div className="w-24 h-24 rounded-full border-2 border-[#3b3228] overflow-hidden shrink-0 bg-[#fcf9f2]">
        <AssetImg src={getTokenImage(subject.unit.kind, subject.owner.color)} alt={title} />
      </div>
    );
  } else {
    title = `База: ${subject.owner.name}`;
    const sc = computePlayerScore(subject.owner);
    subtitle = `Текущий счёт: ${sc.score} ПО · Доставлено: ${subject.owner.deliveredArtifacts.length}`;
    description = 'Любая из 5 клеток базы безопасна (героев нельзя атаковать). Доставленные сюда неактивированные артефакты сразу приносят ПО.';
    imgNode = (
      <div
        className="w-20 h-20 rounded-xl border-2 flex items-center justify-center font-display text-2xl font-bold"
        style={{
          backgroundColor: TEAM_META[subject.owner.color].light,
          borderColor: TEAM_META[subject.owner.color].border,
          color: TEAM_META[subject.owner.color].text,
        }}
      >
        {sc.score}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#221d17]/50 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div
        className="sketch-card rounded-2xl max-w-md w-full p-5 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            {imgNode}
            <div className="min-w-0">
              <h3 className="font-display text-xl font-bold text-[#221d17] leading-snug">{title}</h3>
              <p className="text-xs text-[#5c5143] mt-0.5 tabular-nums">{subtitle}</p>
            </div>
          </div>
          <button onClick={onClose} className="sketch-btn w-9 h-9 rounded-lg flex items-center justify-center shrink-0" aria-label="Закрыть">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[#3b3228] leading-relaxed">{description}</p>

        {subject.kind === 'cell' && subject.cell.revealed && subject.cell.artifacts.length > 0 && (
          <div className="pt-2 border-t border-[#3b3228]/20">
            <p className="text-xs font-semibold text-[#5c5143] mb-1.5">На клетке лежит:</p>
            <div className="flex flex-wrap gap-2">
              {subject.cell.artifacts.map((a) => (
                <div key={a.id} className="flex items-center gap-1.5 text-xs bg-[#ebe3d3] px-2 py-1 rounded border border-[#3b3228]/30">
                  <div className="w-5 h-5 rounded-full overflow-hidden">
                    <ArtifactIcon type={a.type} />
                  </div>
                  <span>{ARTIFACT_CATALOG[a.type].name} ({ARTIFACT_CATALOG[a.type].vp} ПО)</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <button onClick={onClose} className="sketch-btn sketch-btn-primary w-full min-h-[44px] rounded-xl text-sm font-semibold">
          Понятно
        </button>
      </div>
    </div>
  );
};

export const ChoiceModal: React.FC<{
  state: GameState;
  choice: PendingChoice | null;
  onResolve: (payload: { unitId?: string; artifactId?: string; mode?: 'move' | 'enemy_art'; cancel?: boolean }) => void;
}> = ({ state, choice, onResolve }) => {
  if (!choice) return null;

  // Board-based choices (boulder, sign, portal, control_swap, map_reveal, book_teleport, save_place, tapok_trolls, crown_move_select) show a compact non-blocking banner instead!
  if (
    choice.kind === 'boulder' ||
    choice.kind === 'sign' ||
    choice.kind === 'portal' ||
    choice.kind === 'control_swap' ||
    choice.kind === 'map_reveal' ||
    choice.kind === 'book_teleport' ||
    choice.kind === 'save_place' ||
    choice.kind === 'tapok_trolls' ||
    choice.kind === 'medusa_target' ||
    choice.kind === 'poison_target' ||
    choice.kind === 'chest_target' ||
    choice.kind === 'crown_move_select'
  ) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-[#221d17]/50 flex items-center justify-center p-4 z-50">
      <div className="sketch-card rounded-2xl max-w-md w-full p-5 flex flex-col gap-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-bold text-[#221d17]">{choice.title}</h3>
            <p className="text-sm text-[#5c5143] mt-1">{choice.description}</p>
          </div>
          <button
            onClick={() => onResolve({ cancel: true })}
            className="sketch-btn w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
            aria-label="Закрыть"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {choice.kind === 'pickup_item' && (
          <div className="flex flex-col gap-2">
            {choice.items.map((art) => (
              <button
                key={art.id}
                onClick={() => onResolve({ artifactId: art.id })}
                className="sketch-btn rounded-xl p-2.5 flex items-center gap-3 min-h-[48px] text-left"
              >
                <div className="w-9 h-9 rounded-full overflow-hidden border border-[#c8962e] bg-[#1e1812] shrink-0">
                  <ArtifactIcon type={art.type} />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#221d17]">{ARTIFACT_CATALOG[art.type].name}</div>
                  <div className="text-xs text-[#5c5143] tabular-nums">{ARTIFACT_CATALOG[art.type].vp} ПО</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {choice.kind === 'goblin_hire' && (
          <div className="flex flex-col gap-2">
            {choice.artifactOptions.map(({ artifact }) => (
              <button
                key={artifact.id}
                onClick={() => onResolve({ artifactId: artifact.id })}
                className="sketch-btn rounded-xl p-2.5 flex items-center gap-3 min-h-[48px] text-left"
              >
                <div className="w-9 h-9 rounded-full overflow-hidden border border-[#c8962e] bg-[#1e1812] shrink-0">
                  <ArtifactIcon type={artifact.type} />
                </div>
                <div className="text-sm font-bold text-[#221d17]">
                  Отдать «{ARTIFACT_CATALOG[artifact.type].name}»
                </div>
              </button>
            ))}
          </div>
        )}

        {choice.kind === 'crown_mode' && (
          <div className="flex flex-col gap-2">
            <button
              onClick={() => onResolve({ mode: 'move' })}
              className="sketch-btn sketch-btn-primary rounded-xl min-h-[46px] text-sm font-semibold"
            >
              Полноценный ход любым героем на карте
            </button>
            <button
              onClick={() => onResolve({ mode: 'enemy_art' })}
              className="sketch-btn rounded-xl min-h-[46px] text-sm font-semibold"
            >
              Активировать чужой артефакт (сжечь ПО)
            </button>
          </div>
        )}

        {choice.kind === 'crown_enemy_artifact' && (
          <div className="flex flex-col gap-2 max-h-64 overflow-y-auto paper-scroll">
            {state.units
              .filter((u) => u.alive && u.playerId !== state.players[state.turn.playerIndex].id && u.items.some((i) => !i.consumed && !i.activatedByPlayerId))
              .flatMap((u) =>
                u.items
                  .filter((i) => !i.consumed && !i.activatedByPlayerId)
                  .map((i) => ({ unit: u, art: i }))
              )
              .map(({ unit, art }) => (
                <button
                  key={art.id}
                  onClick={() => onResolve({ unitId: unit.id, artifactId: art.id })}
                  className="sketch-btn rounded-xl p-2.5 flex items-center gap-3 min-h-[46px] text-left"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-[#c8962e] bg-[#1e1812] shrink-0">
                    <ArtifactIcon type={art.type} />
                  </div>
                  <div className="text-xs">
                    <div className="font-bold text-[#221d17]">{ARTIFACT_CATALOG[art.type].name} ({ARTIFACT_CATALOG[art.type].vp} ПО)</div>
                    <div className="text-[#5c5143]">У героя: {unit.name}</div>
                  </div>
                </button>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const GameOverModal: React.FC<{
  state: GameState;
  onNewGame: () => void;
}> = ({ state, onNewGame }) => {
  if (state.phase !== 'GAME_OVER') return null;

  const ranked = state.players
    .map((p) => ({ player: p, ...computePlayerScore(p) }))
    .sort((a, b) => b.score - a.score || b.uniqueArtifacts - a.uniqueArtifacts);

  const reasonLabel =
    state.endReason === 'victory'
      ? 'Все клетки открыты, дракон побеждён, артефакты доставлены!'
      : state.endReason === 'mutual'
      ? 'Партия завершена по общему согласию игроков.'
      : 'Партия завершена (один из игроков сдался).';

  return (
    <div className="fixed inset-0 bg-[#221d17]/60 flex items-center justify-center p-4 z-50">
      <div className="sketch-card rounded-2xl max-w-lg w-full p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto paper-scroll">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#f6e7bd] border-2 border-[#c8962e] flex items-center justify-center shrink-0">
            <Trophy className="w-6 h-6 text-[#82610c]" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-[#221d17]">Итоги партии</h2>
            <p className="text-xs text-[#5c5143]">{reasonLabel}</p>
          </div>
        </div>

        {state.tieBreakNote && (
          <div className="text-xs bg-[#f6e7bd] border border-[#c8962e] rounded-lg px-3 py-2 text-[#5c4309]">
            {state.tieBreakNote}
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          {ranked.map((row) => {
            const isWinner = state.winnerIds.includes(row.player.id);
            const tMeta = TEAM_META[row.player.color];
            return (
              <div
                key={row.player.id}
                className={`rounded-xl p-3 border-[1.5px] flex flex-col gap-1.5 ${
                  isWinner ? 'border-[#c8962e] bg-[#fdf6df]' : 'border-[#3b3228]/35 bg-[#fcf9f2]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: tMeta.hex }} />
                    <span className="font-bold text-base text-[#221d17] truncate">
                      {row.player.name}
                      {isWinner ? ' — Победитель' : ''}
                      {row.player.surrendered ? ' (сдался)' : ''}
                    </span>
                  </div>
                  <span className="font-display text-xl font-bold tabular-nums text-[#221d17] shrink-0">
                    {row.score} ПО
                  </span>
                </div>
                <div className="text-xs text-[#5c5143] tabular-nums">
                  Разных артефактов: {row.uniqueArtifacts}
                  {row.player.devilBonusPoints > 0 ? ` · Договор с дьяволом: +${row.player.devilBonusPoints} ПО` : ''}
                </div>
                {row.breakdown.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-0.5">
                    {row.breakdown.map((b, i) => (
                      <span key={i} className="inline-flex items-center gap-1 text-[11px] bg-[#ebe3d3] px-1.5 py-0.5 rounded border border-[#3b3228]/25">
                        <span className="w-4 h-4 rounded-full overflow-hidden inline-block">
                          <ArtifactIcon type={b.type} />
                        </span>
                        {b.name} (+{b.vp})
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <button
          onClick={onNewGame}
          className="sketch-btn sketch-btn-primary w-full min-h-[50px] rounded-xl text-base font-bold flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-5 h-5" />
          Новая партия
        </button>
      </div>
    </div>
  );
};

export const MenuDocsModal: React.FC<{
  open: boolean;
  inGame: boolean;
  settings: GameSettings;
  onChangeSettings: (next: GameSettings) => void;
  onClose: () => void;
  onAgreeEnd?: () => void;
  onSurrender?: () => void;
  onExitToStart?: () => void;
  currentPlayerName?: string;
}> = ({
  open,
  inGame,
  settings,
  onChangeSettings,
  onClose,
  onAgreeEnd,
  onSurrender,
  onExitToStart,
  currentPlayerName,
}) => {
  const [tab, setTab] = useState<'rules' | 'assumptions' | 'apk' | 'game'>(inGame ? 'game' : 'rules');
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const copyPromptHint = () => {
    const text = `Полный расширенный промт сохранён в файле PROMPT_DETAILED_RU.md, а инструкция сборки APK и GitHub Pages — в README_GITHUB_RU.md.`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 bg-[#221d17]/55 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div
        className="sketch-card rounded-2xl max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#3b3228]/25 bg-[#ebe3d3]">
          <h2 className="font-display text-xl font-bold text-[#221d17]">Меню и справка</h2>
          <button onClick={onClose} className="sketch-btn w-9 h-9 rounded-lg flex items-center justify-center" aria-label="Закрыть">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 px-5 pt-3 pb-2 border-b border-[#3b3228]/15 overflow-x-auto">
          {inGame && (
            <button
              onClick={() => setTab('game')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
                tab === 'game' ? 'bg-[#3b3228] text-[#fcf9f2]' : 'bg-[#ebe3d3] text-[#3b3228]'
              }`}
            >
              Управление
            </button>
          )}
          <button
            onClick={() => setTab('rules')}
            className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
              tab === 'rules' ? 'bg-[#3b3228] text-[#fcf9f2]' : 'bg-[#ebe3d3] text-[#3b3228]'
            }`}
          >
            Краткие правила
          </button>
          <button
            onClick={() => setTab('assumptions')}
            className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
              tab === 'assumptions' ? 'bg-[#3b3228] text-[#fcf9f2]' : 'bg-[#ebe3d3] text-[#3b3228]'
            }`}
          >
            Допущения ({ASSUMPTIONS_LIST.length})
          </button>
          <button
            onClick={() => setTab('apk')}
            className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap ${
              tab === 'apk' ? 'bg-[#3b3228] text-[#fcf9f2]' : 'bg-[#ebe3d3] text-[#3b3228]'
            }`}
          >
            GitHub и APK
          </button>
        </div>

        <div className="p-5 overflow-y-auto paper-scroll flex flex-col gap-3 text-sm text-[#3b3228] flex-1">
          {tab === 'game' && inGame && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between p-3 rounded-xl border border-[#3b3228]/25 bg-[#fcf9f2]">
                <span className="font-medium flex items-center gap-2">
                  {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  Звуковые эффекты
                </span>
                <button
                  onClick={() => onChangeSettings({ ...settings, soundEnabled: !settings.soundEnabled })}
                  className={`sketch-btn rounded-lg px-4 py-1.5 text-xs font-bold min-h-[38px] ${
                    settings.soundEnabled ? 'sketch-btn-primary' : ''
                  }`}
                >
                  {settings.soundEnabled ? 'Вкл' : 'Выкл'}
                </button>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl border border-[#3b3228]/25 bg-[#fcf9f2]">
                <span className="font-medium flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Анимации переворотов и ударов
                </span>
                <button
                  onClick={() => onChangeSettings({ ...settings, animationsEnabled: !settings.animationsEnabled })}
                  className={`sketch-btn rounded-lg px-4 py-1.5 text-xs font-bold min-h-[38px] ${
                    settings.animationsEnabled ? 'sketch-btn-primary' : ''
                  }`}
                >
                  {settings.animationsEnabled ? 'Вкл' : 'Выкл'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-[#3b3228]/20">
                {onAgreeEnd && (
                  <button
                    onClick={onAgreeEnd}
                    className="sketch-btn rounded-xl min-h-[46px] text-sm font-semibold flex items-center justify-center gap-2"
                  >
                    <Handshake className="w-4 h-4" />
                    Закончить по договору
                  </button>
                )}
                {onSurrender && (
                  <button
                    onClick={onSurrender}
                    className="sketch-btn sketch-btn-danger rounded-xl min-h-[46px] text-sm font-semibold flex items-center justify-center gap-2"
                  >
                    <Flag className="w-4 h-4" />
                    Сдаться ({currentPlayerName})
                  </button>
                )}
              </div>

              {onExitToStart && (
                <button
                  onClick={onExitToStart}
                  className="sketch-btn rounded-xl min-h-[44px] text-sm font-semibold mt-1"
                >
                  Выйти на стартовый экран (партия сохранится)
                </button>
              )}
            </div>
          )}

          {tab === 'rules' && (
            <div className="flex flex-col gap-2.5 leading-relaxed">
              <p><strong>Цель:</strong> набрать максимум ПО, доставляя неактивированные артефакты (и «Драконье сердце» — 5 ПО) на любую из 5 клеток своей базы, плюс договор с дьяволом (+3 ПО).</p>
              <p><strong>Ход:</strong> выберите одного своего героя (или нанятого гоблина) и перейдите на подсвеченную клетку. Плут ходит на 2 клетки, остальные на 1. Волшебник вместо хода может атаковать магией на 1–2 клетки по прямой или 1 по диагонали через открытые клетки.</p>
              <p><strong>Открытие и поворот:</strong> при входе на закрытую клетку она переворачивается со случайным поворотом 0°/90°/180°/270° — стрелки, тролли и дверь поворачиваются вместе с картинкой.</p>
              <p><strong>Артефакты:</strong> «Активировать» можно бесплатно 1 раз за ход; использовать — со следующего хода (действует до 3 ходов). Использованный артефакт очков не даёт.</p>
              <p><strong>Дракон (4 ХП):</strong> появляется в центре. Видит на 3 клетки по прямой или 2 при диагонали. Ходит сразу после хода ближайшего к нему игрока под управлением соперников. Разрушает мост под собой.</p>
              <p><strong>Подсказка:</strong> удерживайте палец (долгое нажатие) на любой клетке, герое или артефакте, чтобы открыть карточку с полным описанием.</p>
            </div>
          )}

          {tab === 'assumptions' && (
            <div className="flex flex-col gap-2">
              {ASSUMPTIONS_LIST.map((item, i) => (
                <div key={i} className="p-2.5 rounded-lg bg-[#fcf9f2] border border-[#3b3228]/25">
                  <div className="font-bold text-[#221d17] text-xs">{i + 1}. {item.title}</div>
                  <div className="text-xs text-[#5c5143] mt-0.5 leading-relaxed">{item.text}</div>
                </div>
              ))}
            </div>
          )}

          {tab === 'apk' && (
            <div className="flex flex-col gap-3 leading-relaxed text-xs sm:text-sm">
              <p>В проекте уже подготовлены все файлы для автономной публикации и сборки APK:</p>
              <ul className="list-disc pl-5 flex flex-col gap-1">
                <li><strong>public/assets/</strong> — все 75 оригинальных PNG из вашего PDF (44 клетки, 17 токенов, 14 предметов).</li>
                <li><strong>capacitor.config.json</strong> и <strong>.github/workflows/build-apk.yml</strong> — автоматическая сборка debug APK на GitHub Actions.</li>
                <li><strong>README_GITHUB_RU.md</strong> — пошаговая инструкция без терминов для GitHub Pages и скачивания APK.</li>
                <li><strong>PROMPT_DETAILED_RU.md</strong> — расширенный подробный промт со всеми правилами и таблицей допущений.</li>
              </ul>
              <button
                onClick={copyPromptHint}
                className="sketch-btn rounded-lg px-3 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 w-fit"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Скопировано' : 'Скопировать пути к файлам'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const DiceToast: React.FC<{ value: number | null; rolling: boolean; onClose: () => void }> = ({ value, rolling, onClose }) => {
  if (value === null) return null;
  return (
    <button
      type="button"
      onClick={onClose}
      className="fixed top-16 left-1/2 -translate-x-1/2 z-50 sketch-card rounded-2xl px-5 py-3 flex items-center gap-3 shadow-lg"
    >
      <div className={rolling ? 'anim-dice' : ''}>
        <DiceSvg value={value} className="w-11 h-11" />
      </div>
      <div className="text-left">
        <div className="text-[11px] text-[#5c5143] font-semibold">Честный кубик 1к6</div>
        <div className="font-display text-2xl font-bold tabular-nums leading-none text-[#221d17]">{value}</div>
      </div>
    </button>
  );
};
