import { Outlet, ScrollRestoration, type RouteObject } from 'react-router';
import { MessagePage } from './components/MessagePage.tsx';
import { GuidePage } from './guides/GuidePage.tsx';
import { HomePage } from './home/HomePage.tsx';
import { TestPage } from './quiz/TestPage.tsx';
import { RequireLogin } from './session/RequireLogin.tsx';
import { TopicPage } from './topics/TopicPage.tsx';

function Layout() {
  return (
    <>
      <RequireLogin>
        <Outlet />
      </RequireLogin>
      {/* A new page starts at the top, and Back returns to the old position. */}
      <ScrollRestoration />
    </>
  );
}

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    errorElement: <MessagePage title="Something went wrong" text="Reload the page to try again." />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/topics/:slug', element: <TopicPage /> },
      { path: '/topics/:slug/guides/:sectionId', element: <GuidePage /> },
      { path: '/tests/:testId', element: <TestPage /> },
      { path: '*', element: <MessagePage title="Page not found" text="Check the address." /> },
    ],
  },
];
