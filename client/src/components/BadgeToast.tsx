import { motion, AnimatePresence } from 'framer-motion';
import type { AwardedBadge } from '../api/types';

export function BadgeToast({ badges, onClose }: { badges: AwardedBadge[]; onClose: () => void }) {
  return (
    <AnimatePresence>
      {badges.length > 0 && (
        <motion.div
          className="fixed inset-x-0 bottom-6 z-50 mx-auto flex max-w-sm flex-col gap-3 px-4"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
        >
          {badges.map((b) => (
            <button
              key={b.slug}
              onClick={onClose}
              className="flex items-center gap-3 rounded-2xl border-2 border-duo-gold bg-white p-4 text-left shadow-duo"
            >
              <span className="text-3xl">{b.icon}</span>
              <span>
                <span className="block text-xs font-bold uppercase text-duo-gold">Badge unlocked!</span>
                <span className="block font-extrabold text-duo-ink">{b.title}</span>
                <span className="block text-sm text-duo-gray">{b.description}</span>
              </span>
            </button>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
