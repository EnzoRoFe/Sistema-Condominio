"""Service para envio de e-mails."""
import aiosmtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List, Optional, Dict, Any
from jinja2 import Template
import httpx
from app.config import settings


class EmailService:
    """Service para envio de e-mails."""
    
    @staticmethod
    async def get_email_config(condo_id: int) -> Optional[Dict[str, Any]]:
        """Obtém configuração de e-mail do Condo Service."""
        if not settings.CONDO_SERVICE_URL:
            return None
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{settings.CONDO_SERVICE_URL}/api/email-configs/condo/{condo_id}",
                    timeout=5.0
                )
                if response.status_code == 200:
                    return response.json()
                return None
        except Exception:
            return None
    
    @staticmethod
    async def send_email(
        email_config: Dict[str, Any],
        to_emails: List[str],
        subject: str,
        body_html: str,
        body_text: Optional[str] = None
    ) -> bool:
        """Envia e-mail usando configuração do condomínio."""
        try:
            message = MIMEMultipart("alternative")
            message["Subject"] = subject
            message["From"] = email_config.get("from_name") or email_config.get("email")
            message["To"] = ", ".join(to_emails)
            
            if body_text:
                part1 = MIMEText(body_text, "plain")
                message.attach(part1)
            
            part2 = MIMEText(body_html, "html")
            message.attach(part2)
            
            await aiosmtplib.send(
                message,
                hostname=email_config.get("smtp_server"),
                port=email_config.get("smtp_port", 587),
                use_tls=email_config.get("use_tls", True),
                username=email_config.get("email"),
                password=email_config.get("email_password"),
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
    def get_budget_email_template() -> str:
        """Template HTML para e-mail de orçamento."""
        return """
        <html>
        <body>
            <h2>Orçamento: {{ title }}</h2>
            <p><strong>Tipo:</strong> {{ budget_type }}</p>
            <p><strong>Valor Total:</strong> R$ {{ total_amount }}</p>
            <p><strong>Status:</strong> {{ status }}</p>
            <p><strong>Descrição:</strong></p>
            <p>{{ description }}</p>
            {% if items %}
            <h3>Itens:</h3>
            <ul>
            {% for item in items %}
                <li>{{ item.description }} - Qtd: {{ item.quantity }} - R$ {{ item.total_price }}</li>
            {% endfor %}
            </ul>
            {% endif %}
        </body>
        </html>
        """






