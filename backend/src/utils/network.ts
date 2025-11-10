import { ProxyAgent, setGlobalDispatcher } from 'undici';

let proxyConfigured = false;

function getProxyUrl(): string | undefined {
  return (
    process.env.HTTPS_PROXY ??
    process.env.https_proxy ??
    process.env.HTTP_PROXY ??
    process.env.http_proxy
  );
}

export function setupGlobalProxy(): void {
  if (proxyConfigured) {
    return;
  }

  const proxyUrl = getProxyUrl();

  if (!proxyUrl) {
    return;
  }

  const agent = new ProxyAgent(proxyUrl);
  setGlobalDispatcher(agent);
  proxyConfigured = true;
  console.log(`已为所有fetch请求配置HTTP代理: ${proxyUrl}`);
}
