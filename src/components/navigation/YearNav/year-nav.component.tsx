'use client';
import { useId, useState } from 'react';
import clsx from 'clsx';
import Button from '@mui/material/Button';
import Popover from '@mui/material/Popover';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import FirstPageIcon from '@mui/icons-material/FirstPage';
import LastPageIcon from '@mui/icons-material/LastPage';
import type { YearNavProps } from './year-nav.types';
import styles from './year-nav.module.css';

interface IconControlProps {
  label: string;
  target: number | undefined;
  children: React.ReactNode;
}

export default function YearNav({
  year,
  years = [],
  labelId = undefined,
  active = false,
  disabled = false,
  onJump,
}: YearNavProps) {
  const index = years.findIndex((item) => item.year === year);
  const newer = index > 0 ? years[index - 1].year : undefined;
  const older = index >= 0 ? years[index + 1]?.year : undefined;

  const pickerId = useId();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  function pick(target: number) {
    setAnchor(null);
    if (target !== year) onJump?.(target);
  }

  function IconControl({ label, target, children }: IconControlProps) {
    return (
      <IconButton
        aria-label={target ? `${label}: ${target}` : label}
        title={target ? `${target}` : undefined}
        disabled={disabled || target === undefined}
        onClick={() => target !== undefined && onJump?.(target)}
      >
        {children}
      </IconButton>
    );
  }

  return (
    <div className={clsx(styles.year, active && styles.active)}>
      <div className={clsx(styles.controls, styles.controlsStart)}>
        <IconControl label="Nejnovější rok" target={newer && years[0].year}>
          <FirstPageIcon />
        </IconControl>
        <IconControl label="Novější rok" target={newer}>
          <ChevronLeftIcon />
        </IconControl>
      </div>
      <Typography id={labelId} variant="h3" className={styles.title}>
        <Button
          color="inherit"
          className={styles.titleButton}
          aria-label={`Vybrat rok, nyní ${year}`}
          aria-haspopup="dialog"
          aria-expanded={anchor ? 'true' : undefined}
          aria-controls={anchor ? pickerId : undefined}
          disabled={disabled || years.length < 2}
          onClick={(event) => setAnchor(event.currentTarget)}
        >
          {year}
        </Button>
      </Typography>
      <Popover
        id={pickerId}
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{ paper: { className: styles.picker, 'aria-label': 'Výběr roku' } }}
      >
        {years.map((item) => (
          <Button
            key={item.year}
            size="small"
            className={styles.pickerYear}
            variant={item.year === year ? 'contained' : 'text'}
            aria-current={item.year === year ? 'true' : undefined}
            onClick={() => pick(item.year)}
          >
            {item.year}
          </Button>
        ))}
      </Popover>
      <div className={clsx(styles.controls, styles.controlsEnd)}>
        <IconControl label="Starší rok" target={older}>
          <ChevronRightIcon />
        </IconControl>
        <IconControl label="Nejstarší rok" target={older && years[years.length - 1].year}>
          <LastPageIcon />
        </IconControl>
      </div>
    </div>
  );
}
