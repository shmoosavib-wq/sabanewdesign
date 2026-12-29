using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.DependencyInjection;

using var host = Host.CreateApplicationBuilder(args).Build();
host.Services.GetRequiredService<ILoggerFactory>().CreateLogger("Sababar.Worker")
    .LogInformation("Worker host starting; payment processing is disabled.");
await host.RunAsync();
