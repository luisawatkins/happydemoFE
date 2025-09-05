import React, { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import style from './home.module.scss';
import ShareShowcase from '../share-showcase/share-showcase';
import SuccessPage from '../billing/success/success-page';
import Checkout from '../billing/checkout/checkout';

// Lazy load components
const BillingPage = lazy(() => import('../billing/billing'));
const Workspace = lazy(() => import('../workspace/workspace'));
const Onboarding = lazy(() => import('../onboarding/onboarding'));
const Demo = lazy(() => import('../demo/demo'));
const SharedDemo = lazy(() => import('../demo/shared-demo/shared-demo'));
const SharedDemoNew = lazy(() => import('../share-demo/share-demo'));
const PersonalWorkspace = lazy(
  () => import('../demo/personal-workspace/personal-workspace')
);
const FolderDetails = lazy(
  () => import('../demo/personal-workspace/folder-details/folder-details')
);
const FoldersharedDetails = lazy(
  () => import('../demo/shared-demo/folder-details/folder-details')
);
const Analytics = lazy(() => import('../analytics/analytics'));
const Settings = lazy(() => import('../settings/settings'));
const Customization = lazy(() => import('../customization/customization'));
const Preview = lazy(() => import('../preview/preview'));
// const TestPreview = lazy(() => import('../preview/test-preview'));
const Showcases = lazy(() => import('../showcases/showcases'));
const CreateShowcase = lazy(
  () => import('../showcases/create-showcase/create-showcase')
);
const Edit = lazy(() => import('../edit/edit'));

/* eslint-disable-next-line */
export interface HomeProps {}

export function Home(props: HomeProps) {
  return (
    <Suspense
      fallback={
        // <div className={style['loadercontainer']}>
        //   <span className={style['loader']}></span>
        // </div>
        <div className={style['loadercontainer']}>
          <div className={style['loader-container']}>
            <div className={style['rotating-group']}>
              <svg className={style['arc-svg']} viewBox="0 0 200 200">
                <path
                  className={style['arc-path']}
                  d="M 156.57 43.43 A 80 80 0 1 1 43.43 156.57"
                  strokeDasharray="200.2 62.8"
                />
                <path
                  className={style['arc-path']}
                  d="M 43.43 156.57 A 80 80 0 1 1 156.57 43.43"
                  strokeDasharray="200.2 62.8"
                />
              </svg>
              <div className={`${style['dot']} ${style['dot-1']}`}></div>
              <div className={`${style['dot']} ${style['dot-2']}`}></div>
            </div>
            <div className={style['play-icon']}></div>
          </div>
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<Onboarding />}></Route>
        <Route path="/workspace" element={<Workspace />}></Route>
        <Route path="/dashboard" element={<Demo />}></Route>
        <Route path="/billing" element={<BillingPage />}></Route>
        <Route path="/success" element={<SuccessPage />}></Route>
        <Route path="/demo/:id" element={<Preview />}></Route>
        {/* <Route path="/demo1/:id" element={<TestPreview />}></Route> */}
        <Route path="/demo/shared-demo/:id" element={<SharedDemoNew />}></Route>
        <Route path="/sharedworkspace" element={<SharedDemo />}></Route>
        <Route
          path="/personalworkspace"
          element={<PersonalWorkspace />}
        ></Route>
        <Route
          path="/personalworkspace/folder-details/:id"
          element={<FolderDetails />}
        ></Route>
        <Route
          path="/sharedworkspace/folder-details/:id"
          element={<FoldersharedDetails />}
        ></Route>
        <Route
          path="/sharedworkspace/folder-details/:id"
          element={<FoldersharedDetails />}
        ></Route>
        <Route path="/analytics" element={<Analytics />}></Route>
        <Route path="/settings" element={<Settings />}></Route>
        <Route path="/customization" element={<Customization />}></Route>
        <Route path="/showcases" element={<Showcases />}></Route>
        <Route
          path="/showcases/details/:id"
          element={<CreateShowcase />}
        ></Route>
        <Route path="/edit/:id" element={<Edit />}></Route>
        <Route
          path="/showcase/shared-showcase/:id"
          element={<ShareShowcase />}
        ></Route>
        <Route path="/checkout/:id" element={<Checkout />}></Route>
      </Routes>
    </Suspense>
  );
}

export default Home;
