import { useEffect, useRef, useState } from "react";
import { useI18n } from "./I18n.jsx";
import CoverImage from "./CoverImage.jsx";
import { needsSpotifyPlayer } from "./beyond.js";
import { spotifyOpenUrl } from "./spotify.js";

function formatClock(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const mins = Math.floor(total / 60);
  const secs = String(total % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

/**
 * Canon dock: original-1000 Spotify iframe whenever possible.
 * Newly added / iTunes extras use the same chrome; HTML5 audio only powers playback under the hood.
 */
export default function DockPlayer({ track, resolving = false }) {
  const { t } = useI18n();
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    setPlaying(true);
    setCurrent(0);
    setDuration(0);
  }, [track?.id, track?.spotifyEmbedUrl, track?.previewUrl]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || track?.spotifyEmbedUrl) return undefined;
    const onTime = () => setCurrent(audio.currentTime || 0);
    const onMeta = () => setDuration(audio.duration || 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.play?.().catch(() => setPlaying(false));
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
    };
  }, [track?.id, track?.previewUrl, track?.spotifyEmbedUrl]);

  if (!track) return null;

  if (track.spotifyEmbedUrl) {
    return (
      <iframe
        className="dock-frame"
        title={t("nowPlaying")}
        src={track.spotifyEmbedUrl}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      />
    );
  }

  const artist =
    (track.singer && track.singer !== "—" && track.singer) ||
    (track.band && track.band !== "—" && track.band) ||
    "";
  const href = spotifyOpenUrl(track);
  const progress = duration > 0 ? Math.min(100, (current / duration) * 100) : 0;

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio.play();
    } else {
      audio.pause();
    }
  }

  function onSeek(event) {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * duration;
    setCurrent(audio.currentTime);
  }

  return (
    <div className="dock-frame dock-canon-player" role="region" aria-label={t("nowPlaying")}>
      {track.previewUrl ? (
        <audio ref={audioRef} src={track.previewUrl} preload="metadata" autoPlay hidden />
      ) : null}
      <CoverImage className="dock-canon-cover" src={track.coverUrl} alt="" />
      <div className="dock-canon-main">
        <div className="dock-canon-meta">
          <p className="dock-canon-title">{track.name}</p>
          <p className="dock-canon-artist">{artist}</p>
          <span className="dock-canon-preview">Preview</span>
        </div>
        {track.previewUrl ? (
          <div className="dock-canon-progress">
            <span>{formatClock(current)}</span>
            <button type="button" className="dock-canon-seek" aria-label={t("nowPlaying")} onClick={onSeek}>
              <span className="dock-canon-seek-fill" style={{ width: `${progress}%` }} />
            </button>
            <span>-{formatClock(Math.max(0, duration - current))}</span>
          </div>
        ) : (
          <p className="dock-canon-note">
            {resolving || needsSpotifyPlayer(track) ? t("opening") : t("nowPlaying")}
          </p>
        )}
      </div>
      <div className="dock-canon-actions">
        {href ? (
          <a className="dock-canon-spotify" href={href} target="_blank" rel="noreferrer" aria-label={t("addToSpotify")}>
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path
                fill="currentColor"
                d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.5 17.3c-.2.4-.7.5-1 .2-2.8-1.7-6.3-2.1-10.4-1.1-.4.1-.8-.2-.9-.6-.1-.4.2-.8.6-.9 4.5-1 8.4-.6 11.5 1.3.4.2.5.7.2 1.1zm1.5-3.2c-.3.4-.8.6-1.2.3-3.2-2-8.1-2.5-11.9-1.4-.5.1-1-.2-1.1-.7-.1-.5.2-1 .7-1.1 4.3-1.3 9.7-.7 13.4 1.6.4.2.5.8.1 1.3zm.1-3.3C15.3 8.7 8.8 8.5 5.2 9.6c-.6.2-1.2-.2-1.4-.8-.2-.6.2-1.2.8-1.4 4.2-1.3 11.3-1 15.7 1.6.5.3.7 1 .4 1.5-.4.5-1 .7-1.5.4z"
              />
            </svg>
          </a>
        ) : null}
        {track.previewUrl ? (
          <button type="button" className="dock-canon-play" onClick={togglePlay} aria-label={playing ? t("nowPlaying") : t("listen")}>
            {playing ? (
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path fill="currentColor" d="M7 5h3v14H7zm7 0h3v14h-3z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path fill="currentColor" d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>
        ) : href ? (
          <a className="dock-canon-play" href={href} target="_blank" rel="noreferrer" aria-label={t("addToSpotify")}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path fill="currentColor" d="M8 5v14l11-7z" />
            </svg>
          </a>
        ) : null}
      </div>
    </div>
  );
}
