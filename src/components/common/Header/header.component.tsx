import Image from 'next/image';
import MobileNav from '@/components/navigation/MobileNav';
import DesktopNav from '@/components/navigation/DesktopNav';
import styles from './header.module.css';
import site from '@/config/site';
import { assetImage } from '@/lib/utilities/asset-image';
import ShowIf from '@/components/layout/ShowIf';

export default async function Header() {
  const banner = await assetImage(site.season.banner);

  return (
    <>
      <ShowIf below="md">
        <MobileNav />
      </ShowIf>
      <header className={styles.root}>
        <ShowIf above="md">
          <DesktopNav />
        </ShowIf>
        <Image
          src={banner}
          alt="OSKAR"
          placeholder="blur"
          sizes="(max-width: 1200px) 100vw, 1200px"
          priority
        />
      </header>
    </>
  );
}
