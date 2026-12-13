import { Component } from '@angular/core';
import { Footer } from '../../shared/components/footer/footer';
import { Branches } from './sections/branches/branches';
import { Hero } from './sections/hero/hero';
import { PartnersStrip } from './sections/partners-strip/partners-strip';
import { ReviewsSection } from './sections/reviews/reviews';
import { ServicesDirectory } from './sections/services-directory/services-directory';
import { Steps } from './sections/steps/steps';

@Component({
  selector: 'app-home',
  imports: [Hero, PartnersStrip, ServicesDirectory, Steps, Branches, ReviewsSection, Footer],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {}
