import { Link, type LinkProps } from 'react-router-dom';

/**
 * An in-app link that opens in a new tab/window, for links that leave a game or
 * interaction (史實, related places, knowledge cards…) so the one in progress is kept.
 * With HashRouter the href is "#/…", which the browser resolves against this page's URL.
 */
export function OutLink(props: LinkProps) {
  return <Link target="_blank" rel="noopener" {...props} />;
}
