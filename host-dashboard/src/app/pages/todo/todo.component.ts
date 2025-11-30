import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { loadRemoteModule } from '@angular-architects/native-federation';

@Component({
  selector: 'app-todo',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './todo.component.html',
  styleUrl: './todo.component.css'
})
export class TodoComponent implements AfterViewInit, OnDestroy {
  @ViewChild('todoContainer', { static: false }) todoContainer!: ElementRef;
  isLoading = true;
  hasError = false;
  errorMessage = '';

  async ngAfterViewInit() {
    try {
      // Note: Native Federation works differently with React components
      // This is a placeholder for the integration approach
      // The actual remote loading will be handled through a wrapper
      this.isLoading = false;

      // For now, we'll show an iframe approach or instructions
      // A production setup would use a React wrapper component
    } catch (error) {
      console.error('Error loading remote module:', error);
      this.hasError = true;
      this.errorMessage = 'Failed to load the ToDo application. Please ensure the remote is running on port 3001.';
      this.isLoading = false;
    }
  }

  ngOnDestroy() {
    // Cleanup if needed
  }
}
