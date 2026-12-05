import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';
import { Reguistros } from './reguistros';

describe('Reguistros', () => {
  let component: Reguistros;
  let fixture: ComponentFixture<Reguistros>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [Reguistros],
      providers: [provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(Reguistros);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
