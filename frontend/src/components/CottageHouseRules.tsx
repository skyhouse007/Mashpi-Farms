import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Cottage } from '../types';
import { formatCheckTime12h } from '../lib/formatCheckTime';
import { RESERVATION_GUEST_NOTE } from '../data/reservations';

type RuleRow = {
  id: string;
  label: string;
  icon: ReactNode;
  content: ReactNode;
};

function CheckInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden className="h-6 w-6">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3" />
    </svg>
  );
}

function CheckOutIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden className="h-6 w-6">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M14 7l5 5-5 5M9 12h10" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden className="h-6 w-6">
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" d="M12 11v5M12 8h.01" />
    </svg>
  );
}

function FamilyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden className="h-6 w-6">
      <path strokeLinecap="round" d="M9 11a3 3 0 106 0M5 20v-1a4 4 0 014-4h6a4 4 0 014 4v1" />
      <circle cx="12" cy="7" r="2" />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden className="h-6 w-6">
      <circle cx="12" cy="8" r="3" />
      <path strokeLinecap="round" d="M6 20v-1a4 4 0 014-4h4a4 4 0 014 4v1" />
    </svg>
  );
}

function PetIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden className="h-6 w-6">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 11a2 2 0 100-4 2 2 0 000 4zm8 0a2 2 0 100-4 2 2 0 000 4zM6 17c0-2 2.5-3.5 6-3.5s6 1.5 6 3.5"
      />
    </svg>
  );
}

function PartyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden className="h-6 w-6">
      <path strokeLinecap="round" d="M12 3v3M12 18v3M5 12H2M22 12h-3M7 7l-2-2M19 19l-2-2M19 7l-2 2M7 17l-2 2" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function houseRulesForCottage(cottage: Cottage): RuleRow[] {
  const checkIn = formatCheckTime12h(cottage.checkInTime || '14:00');
  const checkOut = formatCheckTime12h(cottage.checkOutTime || '11:00');
  const maxGuests = cottage.maxGuests;

  return [
    {
      id: 'check-in',
      label: 'Check-in',
      icon: <CheckInIcon />,
      content: <p className="cottage-house-rules__text">From {checkIn}</p>,
    },
    {
      id: 'check-out',
      label: 'Check-out',
      icon: <CheckOutIcon />,
      content: <p className="cottage-house-rules__text">Until {checkOut}</p>,
    },
    {
      id: 'cancellation',
      label: 'Cancellation/ prepayment',
      icon: <InfoIcon />,
      content: (
        <p className="cottage-house-rules__text">
          Cancellation and prepayment policies apply to every stay. See what{' '}
          <Link to="/cancellation-refund" className="cottage-house-rules__link">
            conditions
          </Link>{' '}
          apply when you book.
        </p>
      ),
    },
    {
      id: 'children',
      label: 'Children & Beds',
      icon: <FamilyIcon />,
      content: (
        <div className="cottage-house-rules__stack">
          <div>
            <p className="cottage-house-rules__subheading">Child policies</p>
            <p className="cottage-house-rules__text">
              Children are welcome when included in your booking. This cottage sleeps up to {maxGuests} guests
              total. Add the number of children in your group when you check availability so pricing is correct.
            </p>
          </div>
          <div>
            <p className="cottage-house-rules__subheading">Crib and extra bed policies</p>
            <p className="cottage-house-rules__text">
              Cribs and extra beds are available on request — please tell us when you book.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'age',
      label: 'No age restriction',
      icon: <PersonIcon />,
      content: <p className="cottage-house-rules__text">There is no age requirement for check-in.</p>,
    },
    {
      id: 'pets',
      label: 'Pets',
      icon: <PetIcon />,
      content: (
        <p className="cottage-house-rules__text">
          {RESERVATION_GUEST_NOTE.policies.find((p) => p.includes('pet')) ??
            'Pets are not allowed so farm animals and grazing areas stay calm and safe.'}
        </p>
      ),
    },
    {
      id: 'parties',
      label: 'Parties',
      icon: <PartyIcon />,
      content: <p className="cottage-house-rules__text">Parties and events are not allowed.</p>,
    },
    {
      id: 'smoking',
      label: 'Smoking',
      icon: <InfoIcon />,
      content: (
        <p className="cottage-house-rules__text">
          {RESERVATION_GUEST_NOTE.policies.find((p) => p.includes('non-smoking')) ??
            'Mashpi Farms is a non-smoking estate. Please smoke only in designated outdoor areas.'}
        </p>
      ),
    },
  ];
}

type Props = {
  cottage: Cottage;
};

export function CottageHouseRules({ cottage }: Props) {
  const rows = houseRulesForCottage(cottage);

  return (
    <section className="cottage-house-rules" aria-labelledby="cottage-house-rules-heading">
      <h2 id="cottage-house-rules-heading" className="cottage-house-rules__title">
        House rules
      </h2>
      <div className="cottage-house-rules__list">
        {rows.map((row) => (
          <div key={row.id} className="cottage-house-rules__row">
            <div className="cottage-house-rules__label-cell">
              <span className="cottage-house-rules__icon">{row.icon}</span>
              <span className="cottage-house-rules__label">{row.label}</span>
            </div>
            <div className="cottage-house-rules__content-cell">{row.content}</div>
          </div>
        ))}
      </div>
    </section>
  );
}