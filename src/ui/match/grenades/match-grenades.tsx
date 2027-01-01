import React from 'react';
import { GrenadesTabs } from './grenades-tabs';
import { Outlet } from '@tanstack/react-router';

export function MatchGrenades() {
  return (
    <>
      <GrenadesTabs />
      <Outlet />
    </>
  );
}
