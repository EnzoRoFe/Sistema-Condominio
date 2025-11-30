"""Service para envio de e-mails."""
import aiosmtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List, Optional
from app.models.email_config import EmailConfig
from jinja2 import Template


class EmailService:
    """Service para envio de e-mails."""
    
    @staticmethod
    async def send_email(
        email_config: EmailConfig,
        to_emails: List[str],
        subject: str,
        body_html: str,
        body_text: Optional[str] = None
    ) -> bool:
        """Envia e-mail usando configuração do condomínio."""
        try:
            message = MIMEMultipart("alternative")
            message["Subject"] = subject
            message["From"] = email_config.from_name or email_config.email
            message["To"] = ", ".join(to_emails)
            
            if body_text:
                part1 = MIMEText(body_text, "plain")
                message.attach(part1)
            
            part2 = MIMEText(body_html, "html")
            message.attach(part2)
            
            await aiosmtplib.send(
                message,
                hostname=email_config.smtp_server,
                port=email_config.smtp_port,
                use_tls=email_config.use_tls,
                username=email_config.email,
                password=email_config.email_password,
            )
            
            return True
        except Exception as e:
            print(f"Erro ao enviar e-mail: {e}")
            return False
    
    @staticmethod
    def render_template(template_str: str, context: dict) -> str:
        """Renderiza template Jinja2."""
        template = Template(template_str)
        return template.render(**context)
    
    @staticmethod
    def get_meeting_email_template() -> str:
        """Template HTML para e-mail de reunião."""
        return """
        <html>
        <body>
            <h2>Reunião: {{ title }}</h2>
            <p><strong>Data:</strong> {{ meeting_date }}</p>
            <p><strong>Horário:</strong> {{ meeting_time }}</p>
            <p><strong>Local:</strong> {{ location }}</p>
            <p><strong>Descrição:</strong></p>
            <p>{{ description }}</p>
        </body>
        </html>
        """
    
    @staticmethod
    def get_minutes_email_template() -> str:
        """Template HTML para e-mail de ata."""
        return """
        <html>
        <body>
            <h2>Ata da Reunião: {{ meeting_title }}</h2>
            <p><strong>Data da Reunião:</strong> {{ meeting_date }}</p>
            <p><strong>Conteúdo da Ata:</strong></p>
            <div>{{ content }}</div>
            {% if pdf_path %}
            <p><a href="{{ pdf_path }}">Baixar PDF da Ata</a></p>
            {% endif %}
        </body>
        </html>
        """






