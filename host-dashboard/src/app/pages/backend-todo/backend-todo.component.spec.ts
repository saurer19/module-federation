import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BackendTodoComponent } from './backend-todo.component';

describe('BackendTodoComponent', () => {
  let component: BackendTodoComponent;
  let fixture: ComponentFixture<BackendTodoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BackendTodoComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BackendTodoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
