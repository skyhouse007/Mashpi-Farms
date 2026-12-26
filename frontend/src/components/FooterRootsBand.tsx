import { FooterRootsFlourish } from './FooterRootsFlourish';
import { useInView } from '../hooks/useInView';

export function FooterRootsBand() {
  const { ref, inView } = useInView<HTMLDivElement>({
    rootMargin: '0px 0px 0px 0px',
    threshold: 0.35,
    once: true,
  });

  return (
    <div
      ref={ref}
      className={`site-footer__roots${inView ? ' site-footer__roots--in-view' : ''}`}
      aria-hidden
    >
      <div className="site-footer__roots-reveal">
        <FooterRootsFlourish />
        <p className="site-footer__roots-text">
          <span className="site-footer__roots-word">Back</span>
          <span className="site-footer__roots-script">to the</span>
          <span className="site-footer__roots-word">
            roots<span className="site-footer__roots-dot">.</span>
          </span>
        </p>
        <FooterRootsFlourish />
      </div>
    </div>
  );
}