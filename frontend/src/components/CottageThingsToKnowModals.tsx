import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Cctv, CigaretteOff, Clock, MegaphoneOff, PawPrint, Waves } from 'lucide-react';
import type { Cottage } from '../types';
import { RESERVATION_CANCELLATION_POLICY_LINES, RESERVATION_GUEST_NOTE } from '../data/reservations';
import { formatCheckTime12h } from '../lib/formatCheckTime';
import { CottageDetailModal } from './CottageDetailModal';
import { MashpiIcon } from './ui/MashpiIcon';

export type ThingsToKnowModalId = 'house-rules' | 'safety' | 'cancellation';

type Props = {
  openId: ThingsToKnowModalId | null;
  onClose: () => void;
  cottage: Cottage;
};

function ModalRow({ icon, label, detail }: { icon: ReactNode; label: string; detail?: string }) {
  return (
    <li className="cottage-amenities-modal__item">
      <span className="cottage-amenities-modal__item-icon" aria-hidden>
        {icon}
      </span>
      <div className="cottage-amenities-modal__item-text">
        <span className="cottage-amenities-modal__item-label">{label}</span>
        {detail ? <span className="cottage-amenities-modal__item-detail">{detail}</span> : null}
      </div>
    </li>
  );
}

export function CottageThingsToKnowModals({ openId, onClose, cottage }: Props) {
  const checkOut = formatCheckTime12h(cottage.checkOutTime || '11:00');
  const checkIn = formatCheckTime12h(cottage.checkInTime || '14:00');
  const petPolicy =
    RESERVATION_GUEST_NOTE.policies.find((p) => p.includes('pet')) ??
    'We are not pet-friendly at this time so farm animals and grazing areas stay calm and safe.';
  const smokingPolicy =
    RESERVATION_GUEST_NOTE.policies.find((p) => p.includes('non-smoking')) ??
    'Mashpi Farms is a non-smoking estate. Smoke only in designated outdoor areas.';

  return (
    <>
      <CottageDetailModal
        open={openId === 'house-rules'}
        onClose={onClose}
        title="House rules"
        titleId="cottage-house-rules-modal-title"
      >
        <p className="cottage-amenities-modal__intro">
          These guidelines help keep Mashpi calm for guests, farm animals, and the land. You&apos;ll be staying on a
          working homestead—please treat it with care and respect.
        </p>
        <ul className="cottage-amenities-modal__list">
          <ModalRow
            icon={<MashpiIcon icon={Clock} />}
            label={`Check-in from ${checkIn}`}
            detail="On-site team will help you settle in."
          />
          <ModalRow icon={<MashpiIcon icon={Clock} />} label={`Check-out before ${checkOut}`} />
          <ModalRow icon={<MashpiIcon icon={PawPrint} />} label="Pets not allowed" detail={petPolicy} />
          <ModalRow
            icon={<MashpiIcon icon={MegaphoneOff} />}
            label="No parties or events"
            detail="Quiet farm stays only—no loud gatherings or event rentals."
          />
        </ul>
      </CottageDetailModal>

      <CottageDetailModal
        open={openId === 'safety'}
        onClose={onClose}
        title="Safety & property"
        titleId="cottage-safety-modal-title"
      >
        <p className="cottage-amenities-modal__intro">
          Mashpi is a rural estate with shared farm amenities. A few notes so everyone stays comfortable and safe.
        </p>
        <ul className="cottage-amenities-modal__list">
          <ModalRow icon={<MashpiIcon icon={CigaretteOff} />} label="Non-smoking estate" detail={smokingPolicy} />
          <ModalRow
            icon={<MashpiIcon icon={Waves} />}
            label="Pool & farm areas"
            detail="Shared access with other guests. Children must be supervised near water and animals."
          />
          <ModalRow
            icon={<MashpiIcon icon={Cctv} />}
            label="Exterior security cameras"
            detail="Cameras face the gate and rear of the property for guest safety."
          />
        </ul>
      </CottageDetailModal>

      <CottageDetailModal
        open={openId === 'cancellation'}
        onClose={onClose}
        title="Cancellation policy"
        titleId="cottage-cancellation-modal-title"
      >
        <p className="cottage-amenities-modal__intro">
          Cancellation and prepayment terms apply to every stay. {RESERVATION_GUEST_NOTE.blackout}
        </p>
        <ul className="cottage-amenities-modal__list cottage-amenities-modal__list--plain">
          {RESERVATION_CANCELLATION_POLICY_LINES.map((line) => (
            <li key={line} className="cottage-amenities-modal__bullet">
              {line}
            </li>
          ))}
        </ul>
        <p className="cottage-amenities-modal__footer-link">
          <Link to="/cancellation-refund" className="cottage-things-to-know__link" onClick={onClose}>
            Read the full cancellation &amp; refund policy
          </Link>
        </p>
      </CottageDetailModal>
    </>
  );
}