import { Fragment } from 'react';
import { Metadata } from 'next';
import Typography from '@mui/material/Typography';
import DefinitionList from '@/components/layout/DefinitionList';
import DefinitionListItem from '@/components/layout/DefinitionListItem';
import Phone from '@/components/data/Phone';
import Email from '@/components/data/Email';
import styles from './page.module.css';
import MapyCz from '@/components/geo/MapyCz';
import Paper from '@mui/material/Paper';
import Image from 'next/image';
import site from '@/config/site';
import metadataJson from './metadata.json';
import RouterLink from '@/components/navigation/RouterLink';

export const metadata: Metadata = metadataJson;

const { contact, sponsors } = site;
const [addressee, ...addressRest] = contact.address;

export default function ContactsPage() {
  return (
    <main className={styles.root}>
      <div className={styles.content}>
        <section aria-label="Poštovní adresa">
          <Typography variant="h2">Adresa pro dopisy</Typography>
          <address className={styles.address}>
            {addressee}
            <br />
            <i>jméno dítěte</i>&nbsp;
            <Typography component="span" variant="body2" sx={{ fontWeight: 'light' }}>
              (doplňte číslo oddílu, které se dozvíte při odjezdu)
            </Typography>
            {addressRest.map((line, index) => (
              <Fragment key={index}>
                <br />
                {line}
              </Fragment>
            ))}
          </address>
        </section>
        <section aria-label="Kontaktní údaje">
          <Typography variant="h2">Kontakt</Typography>
          <DefinitionList>
            <DefinitionListItem label="Telefon na tábor">
              <Phone>{contact.phone}</Phone>
            </DefinitionListItem>
            <DefinitionListItem label="E-mail">
              <Email>{contact.email}</Email>
            </DefinitionListItem>
          </DefinitionList>
        </section>
        <section aria-label="Telefon na táboře">
          <Typography variant="h2">Telefon na tábor</Typography>
          <DefinitionList>
            {site.season.turnusy.map(({ title, phone }, index) => (
              <DefinitionListItem key={index} label={title}>
                <Phone>{phone}</Phone>
              </DefinitionListItem>
            ))}
            <DefinitionListItem label="provozovatel areálu">
              <Phone>{contact.phone}</Phone>
            </DefinitionListItem>
          </DefinitionList>
        </section>
        <section aria-label="Pořadatel">
          <Typography variant="h2">Organizátor</Typography>
          <Typography sx={{ fontWeight: 'medium' }}>Přátelé LDT Oskar, z.s.</Typography>
          <DefinitionList>
            <DefinitionListItem label="předseda">{contact.chair.name}</DefinitionListItem>
            <DefinitionListItem label="kontakt">
              <Phone>{contact.chair.phone}</Phone> / <Email>{contact.email}</Email>
            </DefinitionListItem>
          </DefinitionList>
        </section>
        <section aria-label="Mapa">
          <MapyCz src={site.season.departure.maps.camp} />
          <p>
            Více informací o odjezdu a příjezdu na tábor{' '}
            <RouterLink href="/pro-zajemce/pred-odjezdem#odjezd">zde</RouterLink>.
          </p>
        </section>
      </div>
      <section aria-label="Sponzoři">
        <Typography variant="h2">Sponzoři</Typography>
        <div className={styles.sponsors}>
          {sponsors.map(({ src, alt, width, height }, index) => (
            <Image
              key={index}
              src={src}
              width={width}
              height={height}
              alt={alt}
              sizes="(max-width: 600px) 100vw, (max-width: 1200px) 50vw, 600px"
            />
          ))}
        </div>
      </section>
      <Paper component="section" className={styles.collab} aria-label="Spolupráce">
        <Typography component="h2" variant="body2" align="center" color="primary.dark" gutterBottom>
          Ve spolupráci
        </Typography>
        <div className={styles.logos}>
          <Image
            src="/logo/casopis.png"
            width={1600}
            height={1500}
            alt="Časopis Tábor Oskar"
            sizes="100px"
            className={styles.logo}
          />
          <Image
            src="/logo/oskar30let.png"
            width={481}
            height={484}
            alt="Tábor Oskar 30 let"
            sizes="100px"
            className={styles.logo}
          />
        </div>
      </Paper>
    </main>
  );
}
