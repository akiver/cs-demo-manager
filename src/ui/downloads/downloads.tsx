import React from 'react';
import { Outlet } from '@tanstack/react-router';
import { TabLink } from 'csdm/ui/components/tabs/tab-link';
import { TabLinks } from 'csdm/ui/components/tabs/tab-links';
import { PendingDownloadsLink } from './pending-downloads-link';

export function Downloads() {
  return (
    <>
      <TabLinks>
        <TabLink link={{ to: '/downloads' }}>Valve</TabLink>
        <TabLink link={{ to: '/downloads/faceit' }}>FACEIT</TabLink>
        <TabLink link={{ to: '/downloads/renown' }}>Renown</TabLink>
        <TabLink link={{ to: '/downloads/5eplay' }}>5EPlay</TabLink>
        <PendingDownloadsLink />
      </TabLinks>
      <Outlet />
    </>
  );
}
