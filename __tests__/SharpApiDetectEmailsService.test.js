const { version } = require('../package.json');

function loadService() {
  let Service;
  jest.isolateModules(() => {
    ({ SharpApiDetectEmailsService: Service } = require('../src'));
  });
  return new Service('test-api-key');
}

afterEach(() => jest.restoreAllMocks());

describe('SharpApiDetectEmailsService', () => {
  test('posts the text to /content/detect_emails and returns the status URL', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    const service = loadService();
    const response = { data: { status_url: 'https://sharpapi.com/api/v1/job/status/abc' } };
    const makeRequest = jest.spyOn(service, 'makeRequest').mockResolvedValue(response);

    const statusUrl = await service.detectEmails('Contact us at support@example.com');

    expect(makeRequest).toHaveBeenCalledWith('POST', '/content/detect_emails', { content: 'Contact us at support@example.com' });
    expect(statusUrl).toBe(response.data.status_url);
  });

  test('warns once per process that the endpoint stops working on 2027-06-16', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const service = loadService();
    jest.spyOn(service, 'makeRequest').mockResolvedValue({ data: { status_url: 'https://x/job/status/1' } });

    await service.detectEmails('first');
    await service.detectEmails('second');

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('2027-06-16');
  });

  test('sends the package version in the User-Agent', () => {
    expect(loadService().userAgent).toBe(`@sharpapi/sharpapi-node-detect-emails/${version}`);
  });
});
