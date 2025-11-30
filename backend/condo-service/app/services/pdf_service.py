"""Service para geração de PDFs."""
from weasyprint import HTML
from typing import Optional
import os
from app.config import settings


class PDFService:
    """Service para geração de PDFs."""
    
    @staticmethod
    def generate_minutes_pdf(
        meeting_title: str,
        meeting_date: str,
        content: str,
        output_path: str
    ) -> bool:
        """Gera PDF de ata de reunião."""
        try:
            html_content = f"""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    body {{
                        font-family: Arial, sans-serif;
                        margin: 40px;
                        line-height: 1.6;
                    }}
                    h1 {{
                        text-align: center;
                        color: #333;
                    }}
                    .header {{
                        margin-bottom: 30px;
                    }}
                    .content {{
                        margin-top: 30px;
                        text-align: justify;
                    }}
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>ATA DE REUNIÃO</h1>
                    <h2>{meeting_title}</h2>
                    <p><strong>Data:</strong> {meeting_date}</p>
                </div>
                <div class="content">
                    {content.replace(chr(10), '<br>')}
                </div>
            </body>
            </html>
            """
            
            # Cria diretório se não existir
            os.makedirs(os.path.dirname(output_path), exist_ok=True)
            
            HTML(string=html_content).write_pdf(output_path)
            return True
        except Exception as e:
            print(f"Erro ao gerar PDF: {e}")
            return False
    
    @staticmethod
    def get_pdf_path(condo_id: int, meeting_id: int) -> str:
        """Retorna caminho para salvar PDF."""
        pdf_dir = os.path.join(settings.UPLOAD_DIR, "pdfs", str(condo_id))
        os.makedirs(pdf_dir, exist_ok=True)
        return os.path.join(pdf_dir, f"minutes_{meeting_id}.pdf")
    
    @staticmethod
    def generate_meeting_pdf(
        meeting_title: str,
        meeting_date: str,
        meeting_time: str,
        location: Optional[str],
        description: Optional[str],
        agenda: Optional[str],
        participants: Optional[list],
        output_path: str
    ) -> bool:
        """Gera PDF da reunião."""
        try:
            participants_html = ""
            if participants:
                participants_html = "<h3>Participantes:</h3><ul>"
                for p in participants:
                    participants_html += f"<li>ID: {p}</li>"
                participants_html += "</ul>"
            
            html_content = f"""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    body {{
                        font-family: Arial, sans-serif;
                        margin: 40px;
                        line-height: 1.6;
                    }}
                    h1 {{
                        text-align: center;
                        color: #333;
                    }}
                    .header {{
                        margin-bottom: 30px;
                        border-bottom: 2px solid #333;
                        padding-bottom: 20px;
                    }}
                    .info {{
                        margin: 20px 0;
                    }}
                    .content {{
                        margin-top: 30px;
                        text-align: justify;
                    }}
                    .agenda {{
                        margin-top: 20px;
                        padding: 15px;
                        background-color: #f5f5f5;
                        border-left: 4px solid #333;
                    }}
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>REUNIÃO</h1>
                    <h2>{meeting_title}</h2>
                </div>
                <div class="info">
                    <p><strong>Data:</strong> {meeting_date}</p>
                    <p><strong>Hora:</strong> {meeting_time}</p>
                    <p><strong>Local:</strong> {location or 'A definir'}</p>
                </div>
                {participants_html}
                {f'<div class="agenda"><h3>Pauta:</h3><p>{agenda.replace(chr(10), "<br>") if agenda else "Sem pauta"}</p></div>' if agenda else ''}
                {f'<div class="content"><h3>Descrição:</h3><p>{description.replace(chr(10), "<br>") if description else "Sem descrição"}</p></div>' if description else ''}
            </body>
            </html>
            """
            
            # Cria diretório se não existir
            os.makedirs(os.path.dirname(output_path), exist_ok=True)
            
            HTML(string=html_content).write_pdf(output_path)
            return True
        except Exception as e:
            print(f"Erro ao gerar PDF da reunião: {e}")
            return False
    
    @staticmethod
    def get_meeting_pdf_path(condo_id: int, meeting_id: int) -> str:
        """Retorna caminho para salvar PDF da reunião."""
        pdf_dir = os.path.join(settings.UPLOAD_DIR, "pdfs", str(condo_id))
        os.makedirs(pdf_dir, exist_ok=True)
        return os.path.join(pdf_dir, f"meeting_{meeting_id}.pdf")




