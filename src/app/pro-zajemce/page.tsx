import { Metadata } from 'next';
import Image from 'next/image';
import Typography from '@mui/material/Typography';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ButtonGroup from '@mui/material/ButtonGroup';
import Button from '@mui/material/Button';
import DownloadIcon from '@mui/icons-material/Download';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import MapyCz from '@/components/geo/MapyCz';
import RouterLink from '@/components/navigation/RouterLink';
import styles from './page.module.css';
import * as assets from './page.assets';
import metadataJson from './metadata.json';
import site from '@/config/site';
import { formatShortDate } from '@/lib/utilities/format-date';
import { assetImage } from '@/lib/utilities/asset-image';
import Surface from '@/components/layout/Surface';
import ApplicationButton from '@/components/common/ApplicationButton';
import ShowIf from '@/components/layout/ShowIf';
import OskarCard from '@/components/content/OskarCard';

export const metadata: Metadata = metadataJson;

const { turnusy, departure, docs } = site.season;
const TURNUS = { one: 'turnus', few: 'turnusy', many: 'turnusu', other: 'turnusů' } as const;
const turnusWord = TURNUS[new Intl.PluralRules('cs').select(turnusy.length) as keyof typeof TURNUS];
const price = new Intl.NumberFormat('cs-CZ');

export default async function ForApplicantsPage() {
  const cards = await Promise.all(
    turnusy.map(async ({ title, text, imageAlt, from, to, price: amount, image }) => ({
      title,
      text,
      imageAlt,
      dateRange: `${formatShortDate(from)} - ${formatShortDate(to)}`,
      price: `${price.format(amount)},-`,
      image: await assetImage(image),
    })),
  );

  const actions = (orientation: 'vertical' | 'horizontal') => (
    <ButtonGroup
      variant="contained"
      orientation={orientation}
      size="large"
      fullWidth
      className={styles.actions}
    >
      <Button component={RouterLink} href="/pro-zajemce/pred-odjezdem">
        Informace před odjezdem
      </Button>
      <Button href={docs.infection} target="_blank" startIcon={<DownloadIcon />}>
        Bezinfekčnost a GDPR
      </Button>
      <Button href={docs.medical} target="_blank" startIcon={<DownloadIcon />}>
        Lékařský posudek
      </Button>
    </ButtonGroup>
  );

  return (
    <main>
      <ApplicationButton />
      <div className={styles.cards}>
        {cards.map((card) => (
          <OskarCard key={card.title} {...card} />
        ))}
      </div>
      <Surface className={styles.paper}>
        <Image
          src={assets.illustration}
          alt="Tužka poutník"
          sizes="(max-width: 900px) 100px, 300px"
          className={styles.illustration}
        />
        <p>
          Letní tábor Oskar nabízí {turnusy.length} {turnusWord} určené pro děti ve věku od 5 do 16
          let. Pokud jste už vybrali termín, stačí jen vyplnit{' '}
          <RouterLink href="/prihlaska">přihlášku</RouterLink>.
        </p>
        <section aria-label="Cena">
          <Typography component="h2" variant="h4">
            Cena
          </Typography>
          <Typography align="justify">
            Cena zahrnuje stravu, ubytování, program, dopravu z Prahy a zpět, odměny do soutěží.
            Děti si mimo poukaz budou platit fotografii, případné vstupenky a dopravu při celodenním
            výletu.
          </Typography>
        </section>
        <section aria-label="Odjezd">
          <Typography component="h2" variant="h4">
            Odjezd
          </Typography>
          <Typography align="justify" gutterBottom>
            Odjezdy a příjezdy na tábor Oskar jsou z točny autobusů v ulici {departure.place}{' '}
            {departure.note}. Podrobné informace o čase odjezdu a příjezdu obdržíte včas emaile.
          </Typography>
          <Accordion className={styles.accordion}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls="panel-content">
              <Typography component="span">Mapa místa odjezdu</Typography>
            </AccordionSummary>
            <AccordionDetails className={styles.details}>
              <MapyCz src={departure.maps.departure} />
            </AccordionDetails>
          </Accordion>
        </section>
      </Surface>
      <ShowIf above="md">{actions('horizontal')}</ShowIf>
      <ShowIf below="md">{actions('vertical')}</ShowIf>
    </main>
  );
}
