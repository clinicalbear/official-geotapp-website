'use client';

import { V8Css } from '@/components/v8/V8Js';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Database, Smartphone, ArrowRight } from 'lucide-react';
import { getDictionary } from '@/lib/i18n/dictionaries';
import {
  DEFAULT_LOCALE,
  getLocaleFromPathname,
  localizePath,
} from '@/lib/i18n/locale-routing';

export default function LoginPage() {
  const pathname = usePathname();
  const currentLocale = getLocaleFromPathname(pathname) ?? DEFAULT_LOCALE;
  const commonDict = getDictionary(currentLocale);
  const dict = commonDict.login_hub;

  return (
    <div className="cv-page lp-login">
      <V8Css href="pagine-prodotti.css" />
      <V8Css href="next-conversione.css" />
      <section>
        <div className="cv-wrap cv-head">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            dangerouslySetInnerHTML={{ __html: dict.title }}
          />
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="cv-lede"
          >
            {dict.subtitle}
          </motion.p>
        </div>
      </section>

      <section>
        <div className="cv-wrap">
          <div className="cv-grid">
            {/* Flow e' la web app: si entra da flow.geotapp.com. Senza la variabile d'ambiente
                il link finiva su «#» in produzione. */}
            <motion.a
              href={process.env.NEXT_PUBLIC_FLOW_URL || 'https://flow.geotapp.com'}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="cv-card"
            >
              <div className="cv-ico">
                <Database size={40} />
              </div>
              <h2>GeoTapp FLOW</h2>
              <p>{dict.flow.desc}</p>
              <div className="cv-cta">
                {dict.flow.btn}
                <ArrowRight size={18} />
              </div>
            </motion.a>

            {/* TimeTracker e' un'app per telefono: l'accesso si fa dall'app. La card porta alla
                pagina del prodotto, dove ci sono i link a Google Play e App Store.
                (app.geotapp.com non esiste piu'.) */}
            <motion.a
              href={localizePath('/products/geotapp-timetracker', currentLocale)}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="cv-card"
            >
              <div className="cv-ico">
                <Smartphone size={40} />
              </div>
              <h2>GeoTapp TimeTracker</h2>
              <p>{dict.timetracker.desc}</p>
              <div className="cv-cta">
                {dict.timetracker.btn}
                <ArrowRight size={18} />
              </div>
            </motion.a>
          </div>
        </div>
      </section>
    </div>
  );
}
