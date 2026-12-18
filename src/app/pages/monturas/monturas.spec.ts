import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Monturas } from './monturas';

describe('Monturas', () => {
  let component: Monturas;
  let fixture: ComponentFixture<Monturas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Monturas],
    }).compileComponents();

    fixture = TestBed.createComponent(Monturas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
