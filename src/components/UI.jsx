import { useEffect, useState } from "react";
import { INTRO_STORY, LEVEL_1_ITEMS, LEVEL_2_ITEMS, LEVEL_3_ITEMS } from "../constants.js";

/* ─── FUEL METER ────────────────────────────────────────────────────── */
export function FuelMeter({ fuel }) {
  return (
    <div className={`fuel-meter ${fuel <= 25 ? "low" : ""}`} aria-label={`Fuel ${fuel}%`}>
      <span style={{ width: `${fuel}%` }} />
    </div>
  );
}

/* ─── HEALTH METER ──────────────────────────────────────────────────── */
export function HealthMeter({ health }) {
  return (
    <div className={`health-meter ${health <= 30 ? "critical" : ""}`} aria-label={`Health ${health}%`}>
      <span style={{ width: `${health}%` }} />
    </div>
  );
}

/* ─── HUD PANEL ─────────────────────────────────────────────────────── */
export function Hud({
  phase,
  level,
  hasLantern,
  collectedCount,
  collectedItems,
  health,
  fuel,
  ritualProgress,
  message,
  threat,
  interactionPrompt,
}) {
  if (phase === "menu" || phase === "won" || phase === "lost") return null;

  return (
    <div className="hud" aria-live="polite">
      {/* HUD Top Grid */}
      <div className="hud-top">
        {/* Left Panel: Level & Objectives */}
        <section className="hud-panel level-panel">
          <div className="hud-row">
            <p className="hud-label-large" style={{ color: "#f5c87a" }}>Level {level}</p>
            <p className="hud-label-small">ESC to Pause</p>
          </div>
          
          {/* Active Checklist Objectives */}
          <div className="objectives-list" style={{ marginTop: "0.6rem" }}>
            <p className="objective-title">Active Objectives</p>
            <div className="objective-item">
              <span className={`checkbox ${hasLantern ? "checked" : ""}`} />
              <span className="objective-desc">Find the Lantern</span>
            </div>
            {level === 1 ? (
              <>
                <div className="objective-item">
              <span className={`checkbox ${collectedCount === 3 ? "checked" : ""}`} />
              <span className="objective-desc">Collect 3 Sacred Items ({collectedCount}/3)</span>
                </div>
                <div className="objective-item">
                  <span className={`checkbox ${phase === "ritual" ? "checked" : ""}`} />
                  <span className="objective-desc">Perform Shrine Ritual</span>
                </div>
              </>
            ) : level === 2 ? (
              <>
                <div className="objective-item">
                  <span className={`checkbox ${collectedCount >= 4 ? "checked" : ""}`} />
                  <span className="objective-desc">Retrieve 4 Cultural Artifacts ({collectedCount}/4)</span>
                </div>
                <div className="objective-item">
                  <span className={`checkbox ${phase === "ritual" ? "checked" : ""}`} />
                  <span className="objective-desc">Perform Temple Altar Ritual</span>
                </div>
              </>
            ) : (
              <>
                <div className="objective-item">
                  <span className={`checkbox ${collectedCount >= 4 ? "checked" : ""}`} />
                  <span className="objective-desc">Collect 4 Final Relics ({collectedCount}/4)</span>
                </div>
                <div className="objective-item">
                  <span className={`checkbox ${phase === "ritual" ? "checked" : ""}`} />
                  <span className="objective-desc">Perform Final Mandir Ritual</span>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Center-Right Panel: Health & Fuel */}
        <div className="hud-v-group">
          {/* Health Bar */}
          <section className="hud-panel stat-panel health-hud">
            <div className="hud-row">
              <p className="hud-label">Player Health</p>
              <p className={`stat-readout ${health <= 30 ? "critical" : ""}`}>{health}%</p>
            </div>
            <HealthMeter health={health} />
          </section>

          {/* Fuel Bar (Only visible if holding lantern) */}
          {hasLantern && (
            <section className="hud-panel stat-panel fuel-hud">
              <div className="hud-row">
                <p className="hud-label">Lantern Fuel</p>
                <p className={`stat-readout ${fuel <= 25 ? "low" : ""}`}>{fuel}%</p>
              </div>
              <FuelMeter fuel={fuel} />
            </section>
          )}
        </div>

        {/* Far Right: Threat Meter */}
        <section className="hud-panel threat-panel right">
          <p className="hud-label">Khyaa Threat</p>
          <div className="threat-bar" style={{ "--threat": threat }}>
            <span />
          </div>
        </section>
      </div>

      <div className="crosshair" aria-hidden="true" />

      {/* Screen Damage Overlay (Flashes red) */}
      <div className="screen-damage-flash" style={{ opacity: health <= 25 ? 0.35 + Math.sin(Date.now() * 0.01) * 0.15 : 0 }} />

      {/* Center Interaction Prompt */}
      {interactionPrompt && (
        <div className="interaction-prompt">
          {interactionPrompt}
        </div>
      )}

      {/* HUD Bottom: Inventory and Narrative Message */}
      <div className="hud-bottom">
        {/* Visual Inventory */}
        <div className="inventory-display">
          <p className="inventory-title">Inventory:</p>
          <div className="inventory-items">
            {hasLantern && <span className="inv-badge item-lantern">🪔 Lantern</span>}
            {level === 1 ? (
              LEVEL_1_ITEMS.filter((item) => collectedItems.includes(item.id)).map((item) => (
                <span key={item.id} className="inv-badge item-lamp">🕯️ {item.name}</span>
              ))
            ) : level === 2 ? (
              <>
                {collectedItems.includes(0) && <span className="inv-badge item-bell">🔔 Sacred Bell</span>}
                {collectedItems.includes(1) && <span className="inv-badge item-beads">📿 Prayer Beads</span>}
                {collectedItems.includes(2) && <span className="inv-badge item-scroll">📜 Ancient Scroll</span>}
                {collectedItems.includes(3) && <span className="inv-badge item-vajra">⚡ Ritual Vajra</span>}
              </>
            ) : (
              LEVEL_3_ITEMS.filter((item) => collectedItems.includes(item.id)).map((item) => (
                <span key={item.id} className="inv-badge item-scroll">🗝️ {item.name}</span>
              ))
            )}
          </div>
        </div>

        <p className="message">{message}</p>
        
        {phase === "ritual" && (
          <div className="ritual-meter" aria-label={`Ritual progress ${ritualProgress}%`}>
            <span style={{ width: `${ritualProgress}%` }} />
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── HOW TO PLAY PANEL ─────────────────────────────────────────────── */
export function HowToPlayPanel({ onClose }) {
  return (
    <div className="screen-overlay howto-overlay">
      <div className="title-lockup">
        <p className="kicker">Instructions</p>
        <h2>How To Play</h2>
      </div>

      <section className="story-panel howto-panel" aria-labelledby="howto-heading">
        <div className="howto-section">
          <p className="howto-section-title">🎮 Movement</p>
          <div className="howto-row"><span className="howto-key">W A S D</span><span className="howto-desc">Move around</span></div>
          <div className="howto-row"><span className="howto-key">Mouse</span><span className="howto-desc">Look around</span></div>
          <div className="howto-row"><span className="howto-key">Shift</span><span className="howto-desc">Run</span></div>
          <div className="howto-row"><span className="howto-key">Click Screen</span><span className="howto-desc">Lock mouse / resume</span></div>
        </div>

        <div className="howto-section">
          <p className="howto-section-title">🪔 Interaction</p>
          <div className="howto-row"><span className="howto-key">E</span><span className="howto-desc">Grab lantern, collect items, refill oil, perform ritual</span></div>
          <div className="howto-row"><span className="howto-key">Esc</span><span className="howto-desc">Pause game</span></div>
        </div>

        <div className="howto-section">
          <p className="howto-section-title">🎯 Objective</p>
          <p className="howto-text">Find the lantern, then explore the tole to collect the sacred items hidden in the dark. Keep your lantern fuel topped up — refill it with oil flasks you find along the way. Once you have every item, return to the shrine to begin the ritual and survive until it completes.</p>
        </div>

        <div className="howto-section">
          <p className="howto-section-title">⚠️ Survive</p>
          <p className="howto-text">The Khyaa hunts in the dark. Stay lit, stay alert, and watch your health — if your lantern runs dry or your health hits zero, the night claims you.</p>
        </div>
      </section>

      <button className="start-button" type="button" onClick={onClose}>
        Back
      </button>
    </div>
  );
}

/* ─── PAUSE MENU ────────────────────────────────────────────────────── */
export function PauseMenu({ onResume, onRestart, onMainMenu }) {
  const [showHowTo, setShowHowTo] = useState(false);

  if (showHowTo) {
    return <HowToPlayPanel onClose={() => setShowHowTo(false)} />;
  }

  return (
    <div className="screen-overlay pause-menu">
      <div className="title-lockup">
        <p className="kicker">Game Paused</p>
        <h2>The Bahal is Frozen</h2>
      </div>
      <div className="pause-actions">
        <button className="start-button" type="button" onClick={onResume}>Resume</button>
        <button className="start-button" type="button" onClick={() => setShowHowTo(true)}>How To Play</button>
        <button className="start-button" type="button" onClick={onRestart}>Restart Level</button>
        <button className="start-button" type="button" onClick={onMainMenu}>Main Menu</button>
        <button className="start-button disabled" type="button" disabled>Settings (N/A)</button>
        <button className="start-button disabled" type="button" disabled>Quit (N/A)</button>
      </div>
    </div>
  );
}

/* ─── GAME OVER / DEATH OVERLAY ────────────────────────────────────── */
export function GameOverScreen({ onRestart, onMainMenu }) {
  return (
    <div className="screen-overlay game-over-screen">
      <div className="title-lockup">
        <p className="kicker danger">You Have Perished</p>
        <h1 className="danger-text">Drowned In Dark</h1>
      </div>
      <p className="result-text danger">The Khyaa has drained your life force.</p>
      <section className="story-panel" aria-labelledby="death-heading">
        <p className="story-label danger" id="death-heading">Your Tale Ends</p>
        <p>Your lantern drops, its oil spilling onto the ancient bricks. The courtyard remains silent, and the shadows grow longer...</p>
      </section>
      <div className="pause-actions">
        <button className="start-button" type="button" onClick={onRestart}>Restart Level</button>
        <button className="start-button" type="button" onClick={onMainMenu}>Main Menu</button>
      </div>
    </div>
  );
}

/* ─── END-OF-LEVEL STATISTICS SCREEN ────────────────────────────────── */
export function StatsScreen({
  level,
  timeTaken,
  fuelRemaining,
  healthRemaining,
  itemsCount,
  attacksSurvived,
  unlockedAchievements,
  rating,
  onContinue,
  onRestartGame,
}) {
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  return (
    <div className="screen-overlay stats-overlay">
      <div className="title-lockup">
        <p className="kicker">Mantra Complete</p>
        <h1>Level {level} Finished</h1>
      </div>

      <div className="stats-container">
        {/* Rating Stamp */}
        <div className="rating-stamp-container">
          <p className="rating-label">Overall Rating</p>
          <div className={`rating-letter ${rating.toLowerCase()}`}>{rating}</div>
        </div>

        {/* Numeric stats list */}
        <div className="stats-list">
          <div className="stat-item">
            <span className="stat-name">Time Taken:</span>
            <span className="stat-val">{formatTime(timeTaken)}</span>
          </div>
          <div className="stat-item">
            <span className="stat-name">Remaining Fuel:</span>
            <span className="stat-val">{fuelRemaining}%</span>
          </div>
          <div className="stat-item">
            <span className="stat-name">Remaining Health:</span>
            <span className="stat-val">{healthRemaining}%</span>
          </div>
          <div className="stat-item">
            <span className="stat-name">{level === 3 ? "Final Relics Found:" : "Cultural Artifacts Found:"}</span>
            <span className="stat-val">{itemsCount} / {level === 1 ? 3 : 4}</span>
          </div>
          <div className="stat-item">
            <span className="stat-name">Ghost Attacks Survived:</span>
            <span className="stat-val">{attacksSurvived}</span>
          </div>
        </div>
      </div>

      {/* Badges/Achievements Unlocked Panel */}
      {unlockedAchievements.length > 0 && (
        <section className="achievements-unlocked-section">
          <p className="achievements-section-title">🏆 Achievements Unlocked</p>
          <div className="achievements-grid">
            {unlockedAchievements.map((ach) => (
              <div key={ach.id} className="achievement-unlocked-card">
                <p className="ach-card-name">🏆 {ach.name}</p>
                <p className="ach-card-desc">{ach.desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {level < 3 ? (
        <button className="start-button" type="button" onClick={onContinue}>
          Continue to Level {level + 1}
        </button>
      ) : (
        <button className="start-button" type="button" onClick={onRestartGame}>
          Play Again
        </button>
      )}
    </div>
  );
}

/* ─── ACHIEVEMENT POPUP NOTIFICATION ───────────────────────────────── */
export function AchievementPopup({ achievement }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (achievement) {
      setVisible(true);
      const t = setTimeout(() => {
        setVisible(false);
      }, 3500);
      return () => clearTimeout(t);
    }
  }, [achievement]);

  if (!visible || !achievement) return null;

  return (
    <div className="achievement-popup-card-notify">
      <div className="ach-notify-icon">🏆</div>
      <div className="ach-notify-content">
        <p className="ach-notify-label">ACHIEVEMENT UNLOCKED!</p>
        <p className="ach-notify-title">{achievement.name}</p>
        <p className="ach-notify-desc">{achievement.desc}</p>
      </div>
    </div>
  );
}

/* ─── MAIN MENU OVERLAY ─────────────────────────────────────────────── */
export function Overlay({ phase, onStart }) {
  if (phase !== "menu") return null;

  return (
    <div className="screen-overlay">
      <div className="title-lockup">
        <p className="kicker">Newar community horror</p>
        <h1>Khyaa: The Forgotten Tole</h1>
        <p className="story-line">A fictional Newari night tale of lamps, courtyards, ritual, and the thing that waits when light is forgotten.</p>
      </div>
      
      <section className="story-panel" aria-labelledby="story-heading">
        <p className="story-label" id="story-heading">Before The Night</p>
        {INTRO_STORY.map((line) => <p key={line}>{line}</p>)}
      </section>
      
      <button className="start-button" type="button" onClick={onStart}>
        Begin The Night
      </button>
    </div>
  );
}