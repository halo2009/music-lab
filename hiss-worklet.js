'use strict';
class HissMeter extends AudioWorkletProcessor{
 constructor(options){super();this.size=Math.round(sampleRate*(options.processorOptions?.windowMs||50)/1000);this.count=0;this.sum=0;this.square=0;this.peak=0;this.clipped=0;this.first=0}
 process(inputs,outputs){for(const channel of outputs[0]||[])channel.fill(0);const input=inputs[0]?.[0];if(!input)return true;
 for(let i=0;i<input.length;i++){if(this.count===0)this.first=(currentFrame+i)/sampleRate;const x=input[i];this.sum+=x;this.square+=x*x;this.peak=Math.max(this.peak,Math.abs(x));if(Math.abs(x)>=.98)this.clipped++;this.count++;
 if(this.count===this.size){this.port.postMessage({start:this.first,end:this.first+this.count/sampleRate,rms:Math.sqrt(Math.max(0,this.square/this.count-(this.sum/this.count)**2)),peak:this.peak,clipped:this.clipped/this.count});this.count=0;this.sum=0;this.square=0;this.peak=0;this.clipped=0}}
 return true}
}
registerProcessor('hiss-meter',HissMeter);
