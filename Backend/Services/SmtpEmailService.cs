using MediFlowN.Interfaces;
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace MediFlowN.Services
{
    public class SmtpEmailService : IEmailService
    {
        private readonly IConfiguration _config;

        public SmtpEmailService(IConfiguration config)
        {
            _config = config;
        }

        public async Task SendAsync(string toEmail, string subject, string htmlBody)
        {
            await SendWithAttachmentAsync(toEmail, subject, htmlBody, null, null, null);
        }

        public async Task SendWithAttachmentAsync(
            string toEmail,
            string subject,
            string htmlBody,
            byte[] attachmentBytes,
            string attachmentFileName,
            string contentType = "application/pdf"
        )
        {
            var message = new MimeMessage();
            var from = _config["Email:Smtp:From"] ?? _config["Email:Smtp:User"];
            message.From.Add(MailboxAddress.Parse(from));
            message.To.Add(MailboxAddress.Parse(toEmail));
            message.Subject = subject;

            var builder = new BodyBuilder { HtmlBody = htmlBody };

            if (attachmentBytes != null && !string.IsNullOrEmpty(attachmentFileName))
            {
                builder.Attachments.Add(attachmentFileName, attachmentBytes, ContentType.Parse(contentType));
            }

            message.Body = builder.ToMessageBody();

            using var smtp = new SmtpClient();
            var host = _config["Email:Smtp:Host"];
            var port = int.Parse(_config["Email:Smtp:Port"] ?? "587");
            var user = _config["Email:Smtp:User"];
            var pass = _config["Email:Smtp:Password"];

            await smtp.ConnectAsync(host, port, SecureSocketOptions.StartTls);
            if (!string.IsNullOrWhiteSpace(user))
                await smtp.AuthenticateAsync(user, pass);

            await smtp.SendAsync(message);
            await smtp.DisconnectAsync(true);
        }
    }
}
