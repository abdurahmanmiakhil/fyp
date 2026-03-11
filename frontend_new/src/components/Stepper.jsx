import React from 'react';
import { Check } from 'lucide-react';
import { clsx } from 'clsx';

const Stepper = ({ steps, currentStep }) => {
    return (
        <nav aria-label="Progress">
            <ol role="list" className="overflow-hidden rounded-md lg:flex lg:border-l lg:border-r lg:border-gray-200 lg:rounded-none lg:border-t lg:border-b-0">
                {steps.map((step, stepIdx) => (
                    <li key={step.id} className="relative overflow-hidden lg:flex-1">
                        <div
                            className={clsx(
                                stepIdx === 0 ? 'border-b-0 rounded-t-md' : '',
                                stepIdx === steps.length - 1 ? 'border-t-0 rounded-b-md' : '',
                                'border border-gray-200 overflow-hidden lg:border-0'
                            )}
                        >
                            {currentStep > stepIdx + 1 ? (
                                <div className="group">
                                    <span
                                        className="absolute top-0 left-0 w-1 h-full bg-transparent group-hover:bg-gray-200 lg:w-full lg:h-1 lg:bottom-0 lg:top-auto"
                                        aria-hidden="true"
                                    />
                                    <span
                                        className={clsx(
                                            stepIdx !== 0 ? 'lg:pl-9' : '',
                                            'px-6 py-5 flex items-start text-sm font-medium'
                                        )}
                                    >
                                        <span className="flex-shrink-0">
                                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-medical-600">
                                                <Check className="w-6 h-6 text-white" aria-hidden="true" />
                                            </span>
                                        </span>
                                        <span className="mt-0.5 ml-4 min-w-0 flex flex-col">
                                            <span className="text-xs font-semibold tracking-wide uppercase text-medical-600">{step.name}</span>
                                            <span className="text-sm font-medium text-gray-500">{step.description}</span>
                                        </span>
                                    </span>
                                </div>
                            ) : currentStep === stepIdx + 1 ? (
                                <div aria-current="step">
                                    <span
                                        className="absolute top-0 left-0 w-1 h-full bg-medical-600 lg:w-full lg:h-1 lg:bottom-0 lg:top-auto"
                                        aria-hidden="true"
                                    />
                                    <span
                                        className={clsx(
                                            stepIdx !== 0 ? 'lg:pl-9' : '',
                                            'px-6 py-5 flex items-start text-sm font-medium'
                                        )}
                                    >
                                        <span className="flex-shrink-0">
                                            <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-medical-600">
                                                <span className="text-medical-600">{stepIdx + 1}</span>
                                            </span>
                                        </span>
                                        <span className="mt-0.5 ml-4 min-w-0 flex flex-col">
                                            <span className="text-xs font-semibold tracking-wide uppercase text-medical-600">{step.name}</span>
                                            <span className="text-sm font-medium text-gray-500">{step.description}</span>
                                        </span>
                                    </span>
                                </div>
                            ) : (
                                <div className="group">
                                    <span
                                        className="absolute top-0 left-0 w-1 h-full bg-transparent group-hover:bg-gray-200 lg:w-full lg:h-1 lg:bottom-0 lg:top-auto"
                                        aria-hidden="true"
                                    />
                                    <span
                                        className={clsx(
                                            stepIdx !== 0 ? 'lg:pl-9' : '',
                                            'px-6 py-5 flex items-start text-sm font-medium'
                                        )}
                                    >
                                        <span className="flex-shrink-0">
                                            <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-gray-300">
                                                <span className="text-gray-500">{stepIdx + 1}</span>
                                            </span>
                                        </span>
                                        <span className="mt-0.5 ml-4 min-w-0 flex flex-col">
                                            <span className="text-xs font-semibold tracking-wide uppercase text-gray-500">{step.name}</span>
                                            <span className="text-sm font-medium text-gray-500">{step.description}</span>
                                        </span>
                                    </span>
                                </div>
                            )}
                            {stepIdx !== 0 ? (
                                <>
                                    {/* Separator */}
                                    <div className="hidden absolute top-0 left-0 w-3 inset-0 lg:block" aria-hidden="true">
                                        <svg
                                            className="h-full w-full text-gray-300"
                                            viewBox="0 0 12 82"
                                            fill="none"
                                            preserveAspectRatio="none"
                                        >
                                            <path d="M0.5 0V31L10.5 41L0.5 51V82" stroke="currentcolor" vectorEffect="non-scaling-stroke" />
                                        </svg>
                                    </div>
                                </>
                            ) : null}
                        </div>
                    </li>
                ))}
            </ol>
        </nav>
    );
};

export default Stepper;
