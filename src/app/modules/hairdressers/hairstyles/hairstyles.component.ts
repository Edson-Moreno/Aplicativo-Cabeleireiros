import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DataService } from '../../../shared/data.service';

@Component({
  selector: 'app-hairdressers-hairstyles',
  standalone: true,
  imports: [FormsModule, CommonModule],
  template: `
    <section class="hairstyles">
      <h2>Gestão de Penteados</h2>

      <!-- Adicionar Novo Penteado -->
      <fieldset class="add-hairstyle">
        <legend>
          <i class="fas fa-plus-circle"></i>
          Adicionar Novo Penteado
        </legend>
        <p class="description">Cadastre um novo penteado com todas as informações necessárias para seus clientes.</p>

        <form (ngSubmit)="addHairstyle()" #hairstyleForm="ngForm">
          <div class="form-grid">
            <div class="form-group">
              <label for="name">Nome do Penteado:</label>
              <input type="text" id="name" name="name" [(ngModel)]="newHairstyle.name" required>
            </div>
            <div class="form-group">
              <label for="price">Preço (CVE):</label>
              <input type="number" id="price" name="price" [(ngModel)]="newHairstyle.price" required min="0">
            </div>
            <div class="form-group">
              <label for="duration">Duração (minutos):</label>
              <input type="number" id="duration" name="duration" [(ngModel)]="newHairstyle.duration" required min="1">
            </div>
          </div>
          <div class="form-group">
            <label for="description">Descrição:</label>
            <textarea id="description" name="description" [(ngModel)]="newHairstyle.description" placeholder="Descreva o penteado, técnicas utilizadas, etc."></textarea>
          </div>
          <button type="submit" [disabled]="!hairstyleForm.valid" class="btn-primary">
            <i class="fas fa-plus"></i>
            Adicionar Penteado
          </button>
        </form>
      </fieldset>

      <!-- Penteados Disponíveis -->
      <fieldset class="hairstyles-list">
        <legend>
          <i class="fas fa-cut"></i>
          Penteados Disponíveis
        </legend>
        <p class="description">Gerencie todos os penteados cadastrados no seu salão.</p>

        <div *ngIf="hairstyles.length === 0" class="empty-state">
          <div class="empty-state-content">
            <i class="fas fa-cut"></i>
            <h4>Nenhum penteado cadastrado</h4>
            <p>Comece adicionando seu primeiro penteado usando o formulário acima.</p>
          </div>
        </div>

        <div *ngIf="hairstyles.length > 0" class="hairstyles-grid">
          <div *ngFor="let hairstyle of hairstyles; let i = index" class="hairstyle-card">
            <div class="hairstyle-header">
              <h4>{{ hairstyle.name }}</h4>
              <div class="hairstyle-actions">
                <button (click)="editHairstyle(i)" class="btn-edit" title="Editar">
                  <i class="fas fa-edit"></i>
                </button>
                <button (click)="deleteHairstyle(i)" class="btn-delete" title="Excluir">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </div>

            <div class="hairstyle-content">
              <div class="hairstyle-meta">
                <div class="meta-item">
                  <i class="fas fa-dollar-sign"></i>
                  <span>CVE {{ hairstyle.price }}</span>
                </div>
                <div class="meta-item">
                  <i class="fas fa-clock"></i>
                  <span>{{ hairstyle.duration }} min</span>
                </div>
              </div>

              <div class="hairstyle-description" *ngIf="hairstyle.description">
                <p>{{ hairstyle.description }}</p>
              </div>
            </div>
          </div>
        </div>
      </fieldset>

      <!-- Modal de Edição -->
      <div *ngIf="editingIndex !== null" class="modal-overlay">
        <div class="modal">
          <div class="modal-header">
            <h3>
              <i class="fas fa-edit"></i>
              Editar Penteado
            </h3>
            <button type="button" (click)="cancelEdit()" class="btn-close" title="Fechar">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <form (ngSubmit)="saveEdit()" #editForm="ngForm">
            <div class="form-grid">
              <div class="form-group">
                <label for="editName">Nome do Penteado:</label>
                <input type="text" id="editName" name="editName" [(ngModel)]="editHairstyleData.name" required>
              </div>
              <div class="form-group">
                <label for="editPrice">Preço (CVE):</label>
                <input type="number" id="editPrice" name="editPrice" [(ngModel)]="editHairstyleData.price" required min="0">
              </div>
              <div class="form-group">
                <label for="editDuration">Duração (minutos):</label>
                <input type="number" id="editDuration" name="editDuration" [(ngModel)]="editHairstyleData.duration" required min="1">
              </div>
            </div>
            <div class="form-group">
              <label for="editDescription">Descrição:</label>
              <textarea id="editDescription" name="editDescription" [(ngModel)]="editHairstyleData.description" placeholder="Descreva o penteado..."></textarea>
            </div>
            <div class="modal-actions">
              <button type="submit" [disabled]="!editForm.valid" class="btn-primary">
                <i class="fas fa-save"></i>
                Salvar Alterações
              </button>
              <button type="button" (click)="cancelEdit()" class="btn-secondary">
                <i class="fas fa-times"></i>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  `,
  styles: [`
    section.hairstyles {
      max-width: 900px;
      margin: 0 auto;
      padding: 2rem;
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      border-radius: 16px;
      box-shadow: 0 10px 30px rgba(37, 99, 235, 0.3);
      color: #1f2937;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    h2 {
      margin-bottom: 2rem;
      color: #1e40af;
      text-align: center;
      font-weight: 700;
      font-size: 2rem;
    }

    fieldset {
      border: none;
      border-radius: 12px;
      padding: 1.5rem 2rem;
      margin-bottom: 2rem;
      background: white;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }

    legend {
      font-weight: 700;
      color: #2563eb;
      padding: 0 0.5rem;
      font-size: 1.25rem;
      margin-bottom: 1rem;
      border-bottom: 2px solid #2563eb;
      display: inline-block;
    }

    legend i {
      color: #2563eb;
      font-size: 1.25rem;
      margin-right: 0.5rem;
    }

    .description {
      color: #4b5563;
      font-size: 1rem;
      margin-bottom: 1.5rem;
      font-style: normal;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .form-group {
      margin-bottom: 1rem;
    }

    label {
      display: block;
      margin-top: 1rem;
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: #374151;
    }

    input, textarea {
      width: 100%;
      padding: 0.75rem 1rem;
      border: 1px solid #d1d5db;
      border-radius: 12px;
      font-size: 1rem;
      transition: border-color 0.3s ease;
      background-color: #f9fafb;
      color: #1f2937;
    }

    input:focus, textarea:focus {
      border-color: #2563eb;
      outline: none;
      box-shadow: 0 0 0 3px rgb(37 99 235 / 0.2);
      background-color: white;
    }

    textarea {
      min-height: 100px;
      resize: vertical;
    }

    .btn-primary {
      margin-top: 1.5rem;
      background: linear-gradient(135deg, #3b82f6 0%, #1e40af 100%);
      color: white;
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 12px;
      cursor: pointer;
      font-weight: 700;
      font-size: 1rem;
      transition: all 0.3s ease;
      box-shadow: 0 4px 12px rgb(59 130 246 / 0.3);
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgb(59 130 246 / 0.5);
      background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
    }

    .btn-primary:disabled {
      background: #ccc;
      cursor: not-allowed;
      transform: none;
      box-shadow: none;
    }

    .btn-secondary {
      background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
      color: #374151;
      font-weight: 600;
      padding: 0.75rem 1.5rem;
      border: 2px solid #d1d5db;
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.3s ease;
      font-size: 1rem;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-secondary:hover {
      background: linear-gradient(135deg, #e5e7eb 0%, #d1d5db 100%);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgb(0 0 0 / 0.1);
    }

    .empty-state {
      text-align: center;
      padding: 3rem 2rem;
      color: #6b7280;
    }

    .empty-state-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1rem;
    }

    .empty-state-content i {
      font-size: 4rem;
      color: #d1d5db;
      margin-bottom: 1rem;
    }

    .empty-state-content h4 {
      margin: 0;
      color: #374151;
      font-size: 1.25rem;
      font-weight: 600;
    }

    .empty-state-content p {
      margin: 0;
      color: #6b7280;
      font-size: 0.9rem;
    }

    .hairstyles-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .hairstyle-card {
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
      border-radius: 16px;
      padding: 1.5rem;
      border: 1px solid #e5e7eb;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;
    }

    .hairstyle-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.1);
    }

    .hairstyle-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }

    .hairstyle-header h4 {
      margin: 0;
      color: #1e40af;
      font-size: 1.2rem;
      font-weight: 700;
      flex: 1;
    }

    .hairstyle-actions {
      display: flex;
      gap: 0.5rem;
    }

    .btn-edit, .btn-delete {
      background: none;
      border: none;
      padding: 0.5rem;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s ease;
      font-size: 0.9rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .btn-edit {
      color: #f59e0b;
    }

    .btn-edit:hover {
      background-color: #fef3c7;
    }

    .btn-delete {
      color: #ef4444;
    }

    .btn-delete:hover {
      background-color: #fee2e2;
    }

    .hairstyle-content {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .hairstyle-meta {
      display: flex;
      gap: 1rem;
    }

    .meta-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
      color: #6b7280;
    }

    .meta-item i {
      color: #9ca3af;
      font-size: 0.8rem;
    }

    .meta-item:first-child {
      color: #059669;
      font-weight: 600;
    }

    .meta-item:first-child i {
      color: #10b981;
    }

    .hairstyle-description {
      margin-top: 0.5rem;
    }

    .hairstyle-description p {
      margin: 0;
      color: #6b7280;
      font-size: 0.9rem;
      line-height: 1.5;
    }

    /* Modal Styles */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }

    .modal {
      background-color: white;
      border-radius: 16px;
      width: 90%;
      max-width: 600px;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem 2rem;
      border-bottom: 1px solid #e5e7eb;
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
    }

    .modal-header h3 {
      margin: 0;
      color: #1e40af;
      font-size: 1.25rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .modal-header h3 i {
      color: #2563eb;
      font-size: 1.1rem;
    }

    .btn-close {
      background: none;
      border: none;
      color: #6b7280;
      font-size: 1.25rem;
      cursor: pointer;
      padding: 0.25rem;
      border-radius: 8px;
      transition: all 0.3s ease;
    }

    .btn-close:hover {
      background-color: #f3f4f6;
      color: #374151;
    }

    .modal form {
      padding: 2rem;
    }

    .modal-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 2rem;
      padding-top: 1.5rem;
      border-top: 1px solid #e5e7eb;
    }

    @media (max-width: 768px) {
      section.hairstyles {
        padding: 1rem;
        max-width: 100%;
      }

      fieldset {
        padding: 1rem;
      }

      .form-grid {
        grid-template-columns: 1fr;
        gap: 1rem;
      }

      .hairstyles-grid {
        grid-template-columns: 1fr;
        gap: 1rem;
      }

      .hairstyle-card {
        padding: 1rem;
      }

      .hairstyle-header {
        flex-direction: column;
        gap: 1rem;
        align-items: flex-start;
      }

      .hairstyle-actions {
        align-self: flex-end;
      }

      .hairstyle-meta {
        flex-direction: column;
        gap: 0.5rem;
      }

      .modal {
        width: 95%;
        margin: 1rem;
      }

      .modal-header {
        padding: 1rem 1.5rem;
      }

      .modal form {
        padding: 1.5rem;
      }

      .modal-actions {
        flex-direction: column;
      }

      .btn-primary, .btn-secondary {
        width: 100%;
        justify-content: center;
      }
    }
  `]
})
export class HairdressersHairstylesComponent implements OnInit {
  hairstyles: any[] = [];
  
  newHairstyle = {
    name: '',
    price: 0,
    duration: 30, // Duração padrão de 30 minutos
    description: ''
  };

  editingIndex: number | null = null;
  editHairstyleData = {
    name: '',
    price: 0,
    duration: 30,
    description: ''
  };

  constructor(private dataService: DataService) {}

  ngOnInit() {
    this.hairstyles = this.dataService.getHairstyles();
  }

  addHairstyle() {
    if (this.newHairstyle.name && this.newHairstyle.price > 0) {
      this.dataService.addHairstyle({...this.newHairstyle});
      this.hairstyles = this.dataService.getHairstyles();
      this.newHairstyle = { name: '', price: 0, duration: 30, description: '' };
    }
  }

  editHairstyle(index: number) {
    this.editingIndex = index;
    this.editHairstyleData = {...this.hairstyles[index]};
  }

  saveEdit() {
    if (this.editingIndex !== null) {
      this.dataService.updateHairstyle(this.editingIndex, this.editHairstyleData);
      this.hairstyles = this.dataService.getHairstyles();
      this.cancelEdit();
    }
  }

  cancelEdit() {
    this.editingIndex = null;
    this.editHairstyleData = { name: '', price: 0, duration: 30, description: '' };
  }

  deleteHairstyle(index: number) {
    if (confirm('Tem certeza que deseja excluir este penteado?')) {
      this.dataService.deleteHairstyle(index);
      this.hairstyles = this.dataService.getHairstyles();
    }
  }
}
