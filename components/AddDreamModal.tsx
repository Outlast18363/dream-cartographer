"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, MoonStar, X } from "lucide-react";
import { RealtimeDreamRecorder } from "./RealtimeDreamRecorder";

type Props = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClose: () => void;
};

export function AddDreamModal({ value, onChange, onSubmit, onClose }: Props) {
  const textarea = useRef<HTMLTextAreaElement>(null);
  const [voiceActive, setVoiceActive] = useState(false);

  useEffect(() => {
    textarea.current?.focus();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.section
        initial={{ y: 28, scale: 0.96, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 18, scale: 0.97, opacity: 0 }}
        transition={{ type: "spring", stiffness: 240, damping: 26 }}
        className="add-modal glass-panel"
        aria-modal="true"
        role="dialog"
        aria-labelledby="add-dream-title"
      >
        <button className="icon-button modal-close" onClick={onClose} aria-label="关闭">
          <X size={18} />
        </button>
        <div className="modal-moon"><MoonStar size={22} strokeWidth={1.4} /></div>
        <span className="modal-kicker">NEW DREAM ENTRY</span>
        <h2 id="add-dream-title">昨晚你梦见了什么？</h2>
        <p>不必整理，也不必解释。只要留下你还记得的部分。</p>

        <div className="dream-input-wrap">
          <textarea
            ref={textarea}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            readOnly={voiceActive}
            rows={6}
            aria-label="描述你的梦境"
            aria-describedby="voice-recorder-status"
            placeholder="写下人物、地点，或任何还留在你脑海里的画面……"
          />
          <span>{value.length} 字</span>
        </div>

        <RealtimeDreamRecorder
          value={value}
          onChange={onChange}
          onActiveChange={setVoiceActive}
        />

        <button className="primary-button submit-dream" onClick={onSubmit} disabled={!value.trim() || voiceActive}>
          <span>记录这个梦</span>
          <ArrowUpRight size={17} />
        </button>
      </motion.section>
    </motion.div>
  );
}
