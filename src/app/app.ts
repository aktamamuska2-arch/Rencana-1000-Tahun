import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { SiteHeader } from './components/site-header';
import { BackdropTextures } from './components/backdrop-textures';
import { TextureDock } from './components/texture-dock';
import { RESEARCH_ACCESS_DATE } from './data/handbook-data';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, SiteHeader, BackdropTextures, TextureDock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly accessDate = RESEARCH_ACCESS_DATE;
}
