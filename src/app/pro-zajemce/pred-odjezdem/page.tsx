import MapyCz from '@/components/geo/MapyCz';
import Typography from '@mui/material/Typography';
import { Metadata } from 'next';
import site from '@/config/site';
import { formatShortDate } from '@/lib/utilities/format-date';
import styles from './page.module.css';
import config from './page.config.json';
import metadataJson from './metadata.json';
import RouterLink from '@/components/navigation/RouterLink';
import Button from '@mui/material/Button';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import List from '@/components/layout/List';
import OpenNew from '@/components/navigation/OpenNew';

export const metadata: Metadata = metadataJson;

const { turnusy, departure } = site.season;
const departureDays = new Intl.ListFormat('cs', { type: 'conjunction' }).formatToParts(
  turnusy.map(({ from }) => `dne ${formatShortDate(from, false)}`),
);

export default function BeforeDeparturePage() {
  return (
    <main>
      <section>
        <Button
          component={RouterLink}
          href="/pro-zajemce"
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          className={styles.goBack}
        >
          Zpět
        </Button>
        <Typography variant="h2">Orientační seznam věcí potřebných na táboře</Typography>
        <List className={styles.checklist}>
          {config.checklist.map((item, index) => {
            return <li key={index}>{item}</li>;
          })}
        </List>
        <Typography>
          Doporučené kapesné 500 Kč. (Pro uhrazení případných nákladů s celodenním výletem – lístek
          na vlak/vstupné či drobný nákup.)
        </Typography>
        <Typography>Seznam je pouze orientační. Doplňte dle potřeb Vašeho dítěte.</Typography>
        <Typography>
          <strong>Cenné věci na tábor nedoporučujeme a neneseme za ně žádnou zodpovědnost.</strong>
        </Typography>
      </section>
      <div className={styles.content}>
        <section>
          <Typography id="odjezd" variant="h2">
            Odjezd na tábor
          </Typography>
          <Typography>
            Odjíždět budeme{' '}
            {departureDays.map(({ type, value }, index) =>
              type === 'element' ? <strong key={index}>{value}</strong> : value,
            )}{' '}
            z točny autobusů v ulici{' '}
            <OpenNew href={departure.maps.departure}>{departure.place}</OpenNew> {departure.note} –
            odjezd <strong>{departure.time}</strong>. Prosíme o příchod nejpozději do{' '}
            {departure.arrive}.
          </Typography>
          <Typography gutterBottom>
            Návrat z tábora je na stejné místo kolem {departure.return}.
          </Typography>
          <MapyCz src={departure.maps.departure} />
        </section>
        <section>
          <Typography variant="h2">Individuální příjezd na tábor</Typography>
          <Typography gutterBottom>
            Pokud povezete dítě na tábor, prosíme o příjezd k přední zelené bráně, která je přímo u
            silnice.
          </Typography>
          <MapyCz src={departure.maps.gate} className={styles.map} />
        </section>
      </div>
    </main>
  );
}
